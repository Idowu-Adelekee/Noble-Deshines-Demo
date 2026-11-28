<?php
/**
 * Plugin Name: Noble Deshines Works & Testimonials
 * Description: "Featured Works" (homepage Works section) and "Testimonials" (homepage, About and Services) for nobledeshines.com. Served at /wp-json/noble/v1/works and /wp-json/noble/v1/testimonials.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

/* ---------- content types ---------- */
add_action('init', function () {
    $common = [
        'public'              => false,
        'show_ui'             => true,
        'show_in_rest'        => false, // classic edit screen, so the simple fields below show
        'supports'            => ['title', 'thumbnail', 'page-attributes'],
        'hierarchical'        => false,
        'exclude_from_search' => true,
    ];
    register_post_type('noble_work', $common + [
        'labels' => [
            'name' => 'Featured Works', 'singular_name' => 'Featured Work', 'menu_name' => 'Featured Works',
            'add_new' => 'Add work', 'add_new_item' => 'Add featured work', 'edit_item' => 'Edit featured work',
            'featured_image' => 'Cover image', 'set_featured_image' => 'Set cover image',
            'remove_featured_image' => 'Remove cover image', 'use_featured_image' => 'Use as cover image',
        ],
        'menu_icon'     => 'dashicons-portfolio',
        'menu_position' => 4,
    ]);
    register_post_type('noble_testimonial', $common + [
        'labels' => [
            'name' => 'Testimonials', 'singular_name' => 'Testimonial', 'menu_name' => 'Testimonials',
            'add_new' => 'Add testimonial', 'add_new_item' => 'Add testimonial', 'edit_item' => 'Edit testimonial',
            'featured_image' => 'Photo', 'set_featured_image' => 'Set photo',
            'remove_featured_image' => 'Remove photo', 'use_featured_image' => 'Use as photo',
        ],
        'menu_icon'     => 'dashicons-format-quote',
        'menu_position' => 5,
    ]);
});

/* Placeholder text in the title box */
add_filter('enter_title_here', function ($text, $post) {
    if ($post->post_type === 'noble_work') return 'Project name';
    if ($post->post_type === 'noble_testimonial') return 'Client name';
    return $text;
}, 10, 2);

/* ---------- fields ---------- */
function noble_content_fields(string $type): array
{
    if ($type === 'noble_work') {
        return [
            'year'     => ['Published year', 'text', 'For example 2025.'],
            'industry' => ['Industry', 'text', 'For example Healthcare.'],
            'service'  => ['Service', 'text', 'For example Web Design.'],
            'link'     => ['Link', 'text', 'Where the card goes: a case study such as /projects/lady-pharmacists, or a full web address. Leave empty for the Projects page.'],
        ];
    }
    return [
        'role'       => ['Role and company', 'text', 'For example Head of Design, GandW.'],
        'quote'      => ['Quote', 'textarea', 'What they said, without quotation marks.'],
        'stat'       => ['Result figure', 'text', 'Short figure shown under the quote, for example 3× or 100%.'],
        'stat_label' => ['Result label', 'text', 'For example More Enquiries.'],
        'avatar_id'  => ['Small round photo', 'image', 'Square headshot shown next to the name. The large photo is set under "Photo" on the right.'],
    ];
}

add_action('add_meta_boxes', function () {
    foreach (['noble_work' => 'Card details', 'noble_testimonial' => 'Testimonial'] as $type => $title) {
        add_meta_box('noble_fields', $title, function ($post) use ($type) {
            wp_nonce_field('noble_fields', 'noble_fields_nonce');
            echo '<table class="form-table" role="presentation">';
            foreach (noble_content_fields($type) as $key => [$label, $kind, $help]) {
                $val = get_post_meta($post->ID, $key, true);
                echo '<tr><th scope="row"><label for="noble_' . esc_attr($key) . '">' . esc_html($label) . '</label></th><td>';
                if ($kind === 'textarea') {
                    echo '<textarea id="noble_' . esc_attr($key) . '" name="noble[' . esc_attr($key) . ']" rows="4" class="large-text">' . esc_textarea($val) . '</textarea>';
                } elseif ($kind === 'image') {
                    $url = $val ? wp_get_attachment_image_url((int) $val, 'thumbnail') : '';
                    echo '<div class="noble-img"><input type="hidden" name="noble[' . esc_attr($key) . ']" value="' . esc_attr($val) . '">';
                    echo '<img src="' . esc_url($url) . '" style="width:72px;height:72px;border-radius:50%;object-fit:cover;display:' . ($url ? 'block' : 'none') . ';margin-bottom:8px">';
                    echo '<button type="button" class="button noble-img-pick">Choose image</button> <button type="button" class="button-link noble-img-clear">Remove</button></div>';
                } else {
                    echo '<input type="text" id="noble_' . esc_attr($key) . '" name="noble[' . esc_attr($key) . ']" value="' . esc_attr($val) . '" class="regular-text">';
                }
                echo '<p class="description">' . esc_html($help) . '</p></td></tr>';
            }
            echo '</table>';
            echo '<p class="description">Use <strong>Order</strong> (Page Attributes, on the right) to sort: lower numbers show first. Only published items appear on the site, within about a minute.</p>';
        }, $type, 'normal', 'high');
    }
});

add_action('admin_enqueue_scripts', function () {
    $screen = get_current_screen();
    if (!$screen || $screen->post_type !== 'noble_testimonial') return;
    wp_enqueue_media();
    wp_add_inline_script('jquery-core', <<<'JS'
jQuery(function ($) {
  $(document).on('click', '.noble-img-pick', function () {
    var box = $(this).closest('.noble-img');
    var frame = wp.media({ title: 'Choose image', library: { type: 'image' }, multiple: false, button: { text: 'Use this image' } });
    frame.on('select', function () {
      var a = frame.state().get('selection').first().toJSON();
      box.find('input').val(a.id);
      box.find('img').attr('src', (a.sizes && a.sizes.thumbnail ? a.sizes.thumbnail.url : a.url)).show();
    });
    frame.open();
  });
  $(document).on('click', '.noble-img-clear', function () {
    var box = $(this).closest('.noble-img');
    box.find('input').val('');
    box.find('img').hide();
  });
});
JS);
});

add_action('save_post', function ($post_id, $post) {
    if (!in_array($post->post_type, ['noble_work', 'noble_testimonial'], true)) return;
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
    if (!isset($_POST['noble_fields_nonce']) || !wp_verify_nonce($_POST['noble_fields_nonce'], 'noble_fields')) return;
    if (!current_user_can('edit_post', $post_id)) return;
    $in = isset($_POST['noble']) && is_array($_POST['noble']) ? wp_unslash($_POST['noble']) : [];
    foreach (noble_content_fields($post->post_type) as $key => [, $kind]) {
        $v = $in[$key] ?? '';
        $v = $kind === 'textarea' ? sanitize_textarea_field($v) : ($kind === 'image' ? (string) absint($v) : sanitize_text_field($v));
        update_post_meta($post_id, $key, $v);
    }
}, 10, 2);

/* List screens: show the order and sort by it */
foreach (['noble_work', 'noble_testimonial'] as $type) {
    add_filter("manage_{$type}_posts_columns", function ($cols) {
        $cols['menu_order'] = 'Order';
        return $cols;
    });
    add_action("manage_{$type}_posts_custom_column", function ($col, $id) {
        if ($col === 'menu_order') echo (int) get_post_field('menu_order', $id);
    }, 10, 2);
}
add_action('pre_get_posts', function ($q) {
    if (is_admin() && $q->is_main_query() && in_array($q->get('post_type'), ['noble_work', 'noble_testimonial'], true) && !$q->get('orderby')) {
        $q->set('orderby', ['menu_order' => 'ASC', 'date' => 'ASC']);
    }
});

/* ---------- public API ---------- */
function noble_content_image($id, $size = 'full')
{
    if (!$id || !($src = wp_get_attachment_image_src((int) $id, $size))) return null;
    return ['url' => $src[0], 'width' => (int) $src[1], 'height' => (int) $src[2], 'alt' => (string) get_post_meta((int) $id, '_wp_attachment_image_alt', true)];
}

function noble_content_items(string $type): array
{
    return get_posts([
        'post_type' => $type, 'post_status' => 'publish', 'numberposts' => 50,
        'orderby' => ['menu_order' => 'ASC', 'date' => 'ASC'],
    ]);
}

add_action('rest_api_init', function () {
    register_rest_route('noble/v1', '/works', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function () {
            return array_map(function ($p) {
                return [
                    'name'     => html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8'),
                    'cover'    => noble_content_image(get_post_thumbnail_id($p)),
                    'year'     => (string) get_post_meta($p->ID, 'year', true),
                    'industry' => (string) get_post_meta($p->ID, 'industry', true),
                    'service'  => (string) get_post_meta($p->ID, 'service', true),
                    'link'     => (string) get_post_meta($p->ID, 'link', true),
                ];
            }, noble_content_items('noble_work'));
        },
    ]);
    register_rest_route('noble/v1', '/testimonials', [
        'methods' => 'GET',
        'permission_callback' => '__return_true',
        'callback' => function () {
            return array_map(function ($p) {
                return [
                    'name'      => html_entity_decode(get_the_title($p), ENT_QUOTES, 'UTF-8'),
                    'role'      => (string) get_post_meta($p->ID, 'role', true),
                    'quote'     => (string) get_post_meta($p->ID, 'quote', true),
                    'stat'      => (string) get_post_meta($p->ID, 'stat', true),
                    'statLabel' => (string) get_post_meta($p->ID, 'stat_label', true),
                    'photo'     => noble_content_image(get_post_thumbnail_id($p)),
                    'avatar'    => noble_content_image(get_post_meta($p->ID, 'avatar_id', true), 'medium'),
                ];
            }, noble_content_items('noble_testimonial'));
        },
    ]);
});

/* ---------- one-time import of the current site content ---------- */
add_action('init', function () {
    if (get_option('noble_content_seeded')) return;
    $file = __DIR__ . '/noble-content-seed.json';
    if (!is_readable($file)) return;
    $data = json_decode(file_get_contents($file), true);
    if (!is_array($data)) return;
    if (!add_option('noble_content_seeded', 'running', '', false)) return; // lock

    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';
    $log = [];
    $image = function ($url, $post_id, $alt) use (&$log) {
        $id = media_sideload_image($url, $post_id, $alt, 'id');
        if (is_wp_error($id)) {
            $log[] = 'no image ' . basename($url) . ': ' . $id->get_error_message();
            return 0;
        }
        update_post_meta($id, '_wp_attachment_image_alt', $alt);
        return (int) $id;
    };

    foreach (($data['works'] ?? []) as $i => $w) {
        $id = wp_insert_post(['post_type' => 'noble_work', 'post_status' => 'publish', 'post_title' => $w['name'], 'menu_order' => $i + 1], true);
        if (is_wp_error($id)) { $log[] = 'fail ' . $w['name']; continue; }
        foreach (['year', 'industry', 'service', 'link'] as $k) update_post_meta($id, $k, $w[$k]);
        if ($img = $image($w['cover_url'], $id, $w['name'] . ' website')) set_post_thumbnail($id, $img);
        $log[] = 'work ' . $w['name'];
    }
    foreach (($data['testimonials'] ?? []) as $i => $t) {
        $id = wp_insert_post(['post_type' => 'noble_testimonial', 'post_status' => 'publish', 'post_title' => $t['name'], 'menu_order' => $i + 1], true);
        if (is_wp_error($id)) { $log[] = 'fail ' . $t['name']; continue; }
        foreach (['role', 'quote', 'stat', 'stat_label'] as $k) update_post_meta($id, $k, $t[$k]);
        if ($img = $image($t['photo_url'], $id, $t['name'] . ', ' . $t['role'])) set_post_thumbnail($id, $img);
        update_post_meta($id, 'avatar_id', (string) $image($t['avatar_url'], $id, $t['name']));
        $log[] = 'testimonial ' . $t['name'];
    }
    update_option('noble_content_seeded', gmdate('c') . ' | ' . implode(' ; ', $log), false);
}, 40);
