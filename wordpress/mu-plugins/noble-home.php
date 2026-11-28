<?php
/**
 * Plugin Name: Noble Deshines Homepage media
 * Description: Adds a "Homepage" screen to wp-admin for the hero image and the showreel video shown on nobledeshines.com, and serves them at /wp-json/noble/v1/home.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

const NOBLE_HOME_OPTION = 'noble_home';

function noble_home_get(): array
{
    $o = get_option(NOBLE_HOME_OPTION, []);
    return wp_parse_args(is_array($o) ? $o : [], ['hero_id' => 0, 'reel_id' => 0, 'poster_id' => 0]);
}

/* ---------- one-time setup: register the files uploaded to uploads/noble/ as media ---------- */
add_action('init', function () {
    if (get_option(NOBLE_HOME_OPTION) !== false) {
        return;
    }
    $up = wp_upload_dir();
    $dir = trailingslashit($up['basedir']) . 'noble/';
    $files = ['hero_id' => 'hero-woman.png', 'reel_id' => 'noble-showreel.mp4', 'poster_id' => 'noble-showreel-poster.jpg'];
    foreach ($files as $f) {
        if (!is_readable($dir . $f)) {
            return; // wait until every file is in place
        }
    }
    if (!add_option(NOBLE_HOME_OPTION, ['hero_id' => 0, 'reel_id' => 0, 'poster_id' => 0], '', false)) {
        return;
    }
    require_once ABSPATH . 'wp-admin/includes/image.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';
    $titles = ['hero_id' => 'Homepage hero image', 'reel_id' => 'Noble Deshines showreel', 'poster_id' => 'Showreel cover image'];
    $alts = ['hero_id' => 'Woman in a pink jacket and patterned sunglasses against a snowy mountain sky', 'poster_id' => 'Noble Deshines showreel'];
    $value = [];
    foreach ($files as $key => $f) {
        $path = $dir . $f;
        $type = wp_check_filetype($f)['type'];
        $id = wp_insert_attachment([
            'post_title'     => $titles[$key],
            'post_mime_type' => $type,
            'post_status'    => 'inherit',
            'guid'           => trailingslashit($up['baseurl']) . 'noble/' . $f,
        ], $path, 0, true);
        if (is_wp_error($id)) {
            continue;
        }
        wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $path));
        if (isset($alts[$key])) {
            update_post_meta($id, '_wp_attachment_image_alt', $alts[$key]);
        }
        $value[$key] = $id;
    }
    update_option(NOBLE_HOME_OPTION, wp_parse_args($value, noble_home_get()), false);
}, 30);

/* ---------- admin screen ---------- */
add_action('admin_init', function () {
    register_setting('noble_home', NOBLE_HOME_OPTION, [
        'type' => 'array',
        'sanitize_callback' => function ($in) {
            $in = is_array($in) ? $in : [];
            return [
                'hero_id'   => absint($in['hero_id'] ?? 0),
                'reel_id'   => absint($in['reel_id'] ?? 0),
                'poster_id' => absint($in['poster_id'] ?? 0),
            ];
        },
    ]);
});

add_action('admin_menu', function () {
    add_menu_page('Homepage', 'Homepage', 'edit_pages', 'noble-home', 'noble_home_screen', 'dashicons-admin-home', 3);
});

// allow editors (not only admins) to save this one option
add_filter('option_page_capability_noble_home', function () {
    return 'edit_pages';
});

add_action('admin_enqueue_scripts', function ($hook) {
    if ($hook === 'toplevel_page_noble-home') {
        wp_enqueue_media();
    }
});

function noble_home_screen()
{
    $o = noble_home_get();
    $fields = [
        'hero_id'   => ['Hero image', 'image', 'The photo beside the headline at the top of the homepage. Portrait, about 760 × 1110 px. Set the "Alternative Text" in the media library to describe it.'],
        'reel_id'   => ['Showreel video', 'video', 'Plays silently on a loop in the homepage video section, and full size when visitors press play. MP4 (H.264), 1920 × 1080, ideally under 15 MB.'],
        'poster_id' => ['Showreel cover image', 'image', 'Shown while the video loads. Landscape 16:9, for example a still from the video.'],
    ];
    ?>
    <div class="wrap">
        <h1>Homepage</h1>
        <p>Changes appear on <a href="https://nobledeshines.com/" target="_blank">nobledeshines.com</a> within about a minute of saving.</p>
        <form method="post" action="options.php">
            <?php settings_fields('noble_home'); ?>
            <table class="form-table" role="presentation">
                <?php foreach ($fields as $key => [$label, $kind, $help]) :
                    $id = (int) $o[$key];
                    $url = $id ? wp_get_attachment_url($id) : '';
                    ?>
                    <tr>
                        <th scope="row"><?php echo esc_html($label); ?></th>
                        <td>
                            <div class="noble-pick" data-kind="<?php echo esc_attr($kind); ?>">
                                <input type="hidden" name="<?php echo esc_attr(NOBLE_HOME_OPTION . '[' . $key . ']'); ?>" value="<?php echo esc_attr($id); ?>">
                                <div class="noble-preview" style="margin-bottom:10px">
                                    <?php if ($url && $kind === 'image') : ?>
                                        <img src="<?php echo esc_url($url); ?>" style="max-width:320px;max-height:240px;border-radius:8px;display:block">
                                    <?php elseif ($url) : ?>
                                        <video src="<?php echo esc_url($url); ?>" muted controls style="max-width:420px;border-radius:8px;display:block"></video>
                                    <?php else : ?>
                                        <em>Nothing chosen, the site uses its built-in default.</em>
                                    <?php endif; ?>
                                </div>
                                <button type="button" class="button noble-choose">Choose <?php echo $kind === 'video' ? 'video' : 'image'; ?></button>
                                <button type="button" class="button-link noble-clear" style="margin-left:10px">Use default</button>
                                <p class="description"><?php echo esc_html($help); ?></p>
                            </div>
                        </td>
                    </tr>
                <?php endforeach; ?>
            </table>
            <?php submit_button('Save homepage'); ?>
        </form>
    </div>
    <script>
    document.querySelectorAll('.noble-pick').forEach(function (box) {
        var kind = box.dataset.kind, input = box.querySelector('input'), prev = box.querySelector('.noble-preview');
        box.querySelector('.noble-choose').addEventListener('click', function () {
            var frame = wp.media({ title: 'Choose ' + kind, library: { type: kind }, multiple: false, button: { text: 'Use this ' + kind } });
            frame.on('select', function () {
                var a = frame.state().get('selection').first().toJSON();
                input.value = a.id;
                prev.innerHTML = kind === 'image'
                    ? '<img src="' + a.url + '" style="max-width:320px;max-height:240px;border-radius:8px;display:block">'
                    : '<video src="' + a.url + '" muted controls style="max-width:420px;border-radius:8px;display:block"></video>';
            });
            frame.open();
        });
        box.querySelector('.noble-clear').addEventListener('click', function () {
            input.value = 0;
            prev.innerHTML = '<em>Nothing chosen, the site uses its built-in default.</em>';
        });
    });
    </script>
    <?php
}

/* ---------- public API for the Astro site ---------- */
add_action('rest_api_init', function () {
    register_rest_route('noble/v1', '/home', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function () {
            $o = noble_home_get();
            $img = function ($id) {
                if (!$id || !($src = wp_get_attachment_image_src($id, 'full'))) {
                    return null;
                }
                return ['url' => $src[0], 'width' => (int) $src[1], 'height' => (int) $src[2], 'alt' => (string) get_post_meta($id, '_wp_attachment_image_alt', true)];
            };
            $video = $o['reel_id'] ? wp_get_attachment_url($o['reel_id']) : '';
            return [
                'hero'   => $img($o['hero_id']),
                'reel'   => $video ? ['video' => $video, 'poster' => $img($o['poster_id'])] : null,
            ];
        },
    ]);
});
