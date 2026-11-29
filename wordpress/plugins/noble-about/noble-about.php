<?php
/**
 * Plugin Name: Noble Deshines About Page
 * Description: Edit the About page of nobledeshines.com: the 4 project photos at the top (About Page) and the team cards with their popup bios (Team). Served at /wp-json/noble/v1/about.
 * Version: 1.0.0
 * Author: Noble Deshines
 */

if (!defined('ABSPATH')) {
    exit;
}

const NOBLE_ABOUT_OPTION = 'noble_about';
const NOBLE_ABOUT_SITE = 'https://nobledeshines.com';

/* ---------- Team content type ---------- */
add_action('init', function () {
    register_post_type('noble_team', [
        'labels' => [
            'name' => 'Team', 'singular_name' => 'Team member', 'menu_name' => 'Team',
            'add_new' => 'Add member', 'add_new_item' => 'Add team member', 'edit_item' => 'Edit team member',
            'featured_image' => 'Photo', 'set_featured_image' => 'Set photo',
            'remove_featured_image' => 'Remove photo', 'use_featured_image' => 'Use as photo',
        ],
        'public'       => false,
        'show_ui'      => true,
        'show_in_rest' => false, // classic edit screen so the fields below show
        'supports'     => ['title', 'thumbnail', 'page-attributes'],
        'menu_icon'    => 'dashicons-groups',
        'menu_position' => 6,
    ]);
});

add_filter('enter_title_here', function ($text, $post) {
    return $post->post_type === 'noble_team' ? 'Full name' : $text;
}, 10, 2);

add_action('add_meta_boxes', function () {
    add_meta_box('noble_team_fields', 'Card and popup', function ($post) {
        wp_nonce_field('noble_team', 'noble_team_nonce');
        $role = get_post_meta($post->ID, 'role', true);
        $bio = get_post_meta($post->ID, 'bio', true);
        $place = get_post_meta($post->ID, 'placement', true) ?: 'left';
        echo '<table class="form-table" role="presentation">';
        echo '<tr><th><label for="noble_role">Role</label></th><td><input type="text" id="noble_role" name="noble_team[role]" value="' . esc_attr($role) . '" class="regular-text"><p class="description">Shown under the name, for example Founder, Creative Director.</p></td></tr>';
        echo '<tr><th><label for="noble_place">Position on the About page</label></th><td><select id="noble_place" name="noble_team[placement]">';
        foreach (['center' => 'Middle (large card)', 'left' => 'Left (small card)', 'right' => 'Right (small card)'] as $k => $label) {
            echo '<option value="' . esc_attr($k) . '"' . selected($place, $k, false) . '>' . esc_html($label) . '</option>';
        }
        echo '</select><p class="description">One person per position. The photo is set under "Photo" on the right (portrait works best).</p></td></tr>';
        echo '<tr><th><label for="noble_bio">Bio</label></th><td><textarea id="noble_bio" name="noble_team[bio]" rows="10" class="large-text">' . esc_textarea($bio) . '</textarea><p class="description">Shown in the popup when the card is clicked. Leave a blank line between paragraphs.</p></td></tr>';
        echo '</table>';
    }, 'noble_team', 'normal', 'high');
});

add_action('save_post_noble_team', function ($post_id) {
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
    if (!isset($_POST['noble_team_nonce']) || !wp_verify_nonce($_POST['noble_team_nonce'], 'noble_team')) return;
    if (!current_user_can('edit_post', $post_id)) return;
    $in = isset($_POST['noble_team']) && is_array($_POST['noble_team']) ? wp_unslash($_POST['noble_team']) : [];
    update_post_meta($post_id, 'role', sanitize_text_field($in['role'] ?? ''));
    update_post_meta($post_id, 'bio', sanitize_textarea_field($in['bio'] ?? ''));
    $p = $in['placement'] ?? 'left';
    update_post_meta($post_id, 'placement', in_array($p, ['center', 'left', 'right'], true) ? $p : 'left');
});

add_filter('manage_noble_team_posts_columns', function ($cols) {
    $cols['noble_role'] = 'Role';
    $cols['noble_place'] = 'Position';
    return $cols;
});
add_action('manage_noble_team_posts_custom_column', function ($col, $id) {
    if ($col === 'noble_role') echo esc_html(get_post_meta($id, 'role', true));
    if ($col === 'noble_place') echo esc_html(ucfirst(get_post_meta($id, 'placement', true) === 'center' ? 'middle' : get_post_meta($id, 'placement', true)));
}, 10, 2);

/* ---------- About Page screen: the 4 project photos ---------- */
function noble_about_get(): array
{
    $o = get_option(NOBLE_ABOUT_OPTION, []);
    $ids = is_array($o) && isset($o['gallery']) && is_array($o['gallery']) ? array_map('absint', $o['gallery']) : [];
    return ['gallery' => array_pad(array_slice($ids, 0, 4), 4, 0)];
}

add_action('admin_init', function () {
    register_setting('noble_about', NOBLE_ABOUT_OPTION, [
        'type' => 'array',
        'sanitize_callback' => function ($in) {
            $g = is_array($in) && isset($in['gallery']) && is_array($in['gallery']) ? $in['gallery'] : [];
            return ['gallery' => array_pad(array_map('absint', array_slice($g, 0, 4)), 4, 0)];
        },
    ]);
});
add_filter('option_page_capability_noble_about', function () {
    return 'edit_pages';
});

add_action('admin_menu', function () {
    add_menu_page('About Page', 'About Page', 'edit_pages', 'noble-about', 'noble_about_screen', 'dashicons-id', 4);
});
add_action('admin_enqueue_scripts', function ($hook) {
    if ($hook === 'toplevel_page_noble-about') wp_enqueue_media();
});

function noble_about_screen()
{
    $o = noble_about_get();
    ?>
    <div class="wrap">
        <h1>About Page</h1>
        <p>The 4 project photos at the top of <a href="<?php echo esc_url(NOBLE_ABOUT_SITE . '/about/'); ?>" target="_blank">nobledeshines.com/about</a>, left to right. Landscape images work best (for example 1530 × 1040). Changes appear within about a minute.</p>
        <p>The team cards and popups are edited under <a href="<?php echo esc_url(admin_url('edit.php?post_type=noble_team')); ?>">Team</a>.</p>
        <form method="post" action="options.php">
            <?php settings_fields('noble_about'); ?>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px;margin:20px 0">
                <?php foreach ($o['gallery'] as $i => $id) :
                    $url = $id ? wp_get_attachment_image_url($id, 'medium') : ''; ?>
                    <div class="noble-pick" style="background:#fff;border:1px solid #dcdcde;border-radius:8px;padding:12px">
                        <strong>Photo <?php echo (int) $i + 1; ?></strong>
                        <input type="hidden" name="<?php echo esc_attr(NOBLE_ABOUT_OPTION); ?>[gallery][]" value="<?php echo esc_attr($id); ?>">
                        <div class="noble-prev" style="margin:10px 0;aspect-ratio:3/2;background:#f0f0f1;border-radius:6px;overflow:hidden">
                            <?php if ($url) : ?><img src="<?php echo esc_url($url); ?>" style="width:100%;height:100%;object-fit:cover"><?php endif; ?>
                        </div>
                        <button type="button" class="button noble-choose">Choose image</button>
                        <button type="button" class="button-link noble-clear" style="margin-left:8px">Use default</button>
                    </div>
                <?php endforeach; ?>
            </div>
            <?php submit_button('Save About page'); ?>
        </form>
    </div>
    <script>
    document.querySelectorAll('.noble-pick').forEach(function (box) {
        var input = box.querySelector('input'), prev = box.querySelector('.noble-prev');
        box.querySelector('.noble-choose').addEventListener('click', function () {
            var f = wp.media({ title: 'Choose image', library: { type: 'image' }, multiple: false, button: { text: 'Use this image' } });
            f.on('select', function () {
                var a = f.state().get('selection').first().toJSON();
                input.value = a.id;
                prev.innerHTML = '<img src="' + (a.sizes && a.sizes.medium ? a.sizes.medium.url : a.url) + '" style="width:100%;height:100%;object-fit:cover">';
            });
            f.open();
        });
        box.querySelector('.noble-clear').addEventListener('click', function () { input.value = 0; prev.innerHTML = ''; });
    });
    </script>
    <?php
}

/* ---------- public API for the site ---------- */
function noble_about_image($id)
{
    if (!$id || !($src = wp_get_attachment_image_src((int) $id, 'full'))) return null;
    return ['url' => $src[0], 'width' => (int) $src[1], 'height' => (int) $src[2], 'alt' => (string) get_post_meta((int) $id, '_wp_attachment_image_alt', true)];
}

add_action('rest_api_init', function () {
    register_rest_route('noble/v1', '/about', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function () {
            $o = noble_about_get();
            $team = get_posts(['post_type' => 'noble_team', 'post_status' => 'publish', 'numberposts' => 20, 'orderby' => ['menu_order' => 'ASC', 'date' => 'ASC']]);
            return [
                'gallery' => array_values(array_filter(array_map('noble_about_image', $o['gallery']))),
                'team' => array_map(function ($p) {
                    return [
                        'name'      => html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8'),
                        'role'      => (string) get_post_meta($p->ID, 'role', true),
                        'bio'       => (string) get_post_meta($p->ID, 'bio', true),
                        'placement' => (string) get_post_meta($p->ID, 'placement', true),
                        'photo'     => noble_about_image(get_post_thumbnail_id($p)),
                    ];
                }, $team),
            ];
        },
    ]);
});

/* ---------- first run: fill in the current site content ---------- */
function noble_about_seed()
{
    if (get_option('noble_about_seeded') || !add_option('noble_about_seeded', 'running', '', false)) return;
    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';
    $log = [];
    $sideload = function ($path, $post_id, $alt) use (&$log) {
        $id = media_sideload_image(NOBLE_ABOUT_SITE . $path, $post_id, $alt, 'id');
        if (is_wp_error($id)) { $log[] = 'no image ' . $path . ': ' . $id->get_error_message(); return 0; }
        update_post_meta($id, '_wp_attachment_image_alt', $alt);
        return (int) $id;
    };

    $gallery = [
        ['/images/projects/fab-treasure-foundation-cover.jpg', 'FAB Treasure Foundation website on a laptop'],
        ['/images/projects/wavve-insurance-cover.jpg', 'Wavve Insurance website on a laptop'],
        ['/images/projects/lelia-homes-cover.jpg', 'Lelia Homes website on a laptop'],
        ['/images/projects/tattu-cover.jpg', 'TATTU website on a laptop'],
    ];
    $ids = [];
    foreach ($gallery as [$path, $alt]) $ids[] = $sideload($path, 0, $alt);
    update_option(NOBLE_ABOUT_OPTION, ['gallery' => $ids], false);

    $team = [
        ['Idowu Adeleke', 'Founder, Creative Director', 'center', '/images/team/idowu.jpg',
            "Idowu founded Noble Deshines to help brands shine consistently, online and off. He leads every first call himself, sets the brand and design direction on each project and stays close to the work until launch.\n\nHe has designed websites, brands and campaigns for nonprofits, media companies and growing businesses. That mix taught him that good design is clear thinking made visible.\n\nClients work with him directly, so the person who hears your goals is the person who makes sure they show up in the finished work."],
        ['Levi Otis', 'Backend Engineer', 'left', '/images/team/levi.jpg',
            "Levi builds the systems that keep our websites fast, secure and easy to manage. From content management and integrations to hosting and performance, he makes sure what looks good also works well.\n\nHe turns designs into reliable code, sets up the tools our clients use every day and keeps a close eye on speed, security and search after launch."],
        ['Ruth Akpabio', 'Digital Marketer', 'right', '/images/team/ruth.jpg',
            "Ruth helps our clients get seen by the right people. She plans campaigns, social content and search strategy that carry the brand voice we build into every channel.\n\nShe tracks what works, reports in plain language and keeps improving, so marketing stays tied to real goals like enquiries, sign-ups and sales."],
    ];
    foreach ($team as $i => [$name, $role, $place, $photo, $bio]) {
        $id = wp_insert_post(['post_type' => 'noble_team', 'post_status' => 'publish', 'post_title' => $name, 'menu_order' => $i + 1], true);
        if (is_wp_error($id)) { $log[] = 'fail ' . $name; continue; }
        update_post_meta($id, 'role', $role);
        update_post_meta($id, 'placement', $place);
        update_post_meta($id, 'bio', $bio);
        if ($img = $sideload($photo, $id, $name . ', ' . $role)) set_post_thumbnail($id, $img);
        $log[] = 'member ' . $name;
    }
    update_option('noble_about_seeded', gmdate('c') . ' | ' . implode(' ; ', $log), false);
}
register_activation_hook(__FILE__, 'noble_about_seed');
// also runs when installed as a must-use plugin (no activation step there)
add_action('init', function () {
    if (!get_option('noble_about_seeded')) noble_about_seed();
}, 50);
