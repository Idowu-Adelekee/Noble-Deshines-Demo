<?php
/**
 * Plugin Name: Noble Deshines Seed (one time)
 * Description: Imports the original 7 Noble Deshines articles from noble-seed.json (authors, categories, tags, featured images). Runs once, records the noble_seeded option, and should then be deleted with its JSON file.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('init', function () {
    if (get_option('noble_seeded')) {
        return;
    }
    $file = __DIR__ . '/noble-seed.json';
    if (!is_readable($file)) {
        return;
    }
    $posts = json_decode(file_get_contents($file), true);
    if (!is_array($posts)) {
        return;
    }
    // lock first so concurrent requests never import twice
    if (!add_option('noble_seeded', 'running', '', false)) {
        return;
    }

    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';

    $log = [];
    foreach ($posts as $p) {
        if (get_page_by_path($p['slug'], OBJECT, 'post')) {
            $log[] = 'skip ' . $p['slug'];
            continue;
        }

        // author: one WordPress user per writer (display name drives the site's author card)
        $login = sanitize_user(strtolower(str_replace(' ', '.', $p['author'])), true);
        $user = get_user_by('login', $login);
        $author_id = $user ? $user->ID : wp_insert_user([
            'user_login'   => $login,
            'user_pass'    => wp_generate_password(32),
            'display_name' => $p['author'],
            'first_name'   => strtok($p['author'], ' '),
            'role'         => 'author',
        ]);
        if (is_wp_error($author_id)) {
            $author_id = 1;
        }

        $cat = term_exists($p['category'], 'category');
        if (!$cat) {
            $cat = wp_insert_term($p['category'], 'category');
        }
        $cat_id = is_array($cat) ? (int) $cat['term_id'] : (int) $cat;

        $id = wp_insert_post([
            'post_type'     => 'post',
            'post_status'   => 'publish',
            'post_name'     => $p['slug'],
            'post_title'    => $p['title'],
            'post_excerpt'  => $p['excerpt'],
            'post_content'  => $p['html'],
            'post_date'     => $p['date'],
            'post_author'   => $author_id,
            'post_category' => $cat_id ? [$cat_id] : [],
            'tags_input'    => $p['tags'],
            'comment_status' => 'closed',
            'ping_status'   => 'closed',
        ], true);
        if (is_wp_error($id)) {
            $log[] = 'fail ' . $p['slug'] . ': ' . $id->get_error_message();
            continue;
        }

        $media = media_sideload_image($p['cover_url'], $id, $p['cover_alt'], 'id');
        if (!is_wp_error($media)) {
            set_post_thumbnail($id, $media);
            update_post_meta($media, '_wp_attachment_image_alt', $p['cover_alt']);
        } else {
            $log[] = 'no image ' . $p['slug'] . ': ' . $media->get_error_message();
        }
        $log[] = 'ok ' . $p['slug'];
    }

    // the default "Hello world!" post is not needed
    $hello = get_page_by_path('hello-world', OBJECT, 'post');
    if ($hello) {
        wp_delete_post($hello->ID, true);
    }

    update_option('noble_seeded', gmdate('c') . ' | ' . implode(' ; ', $log), false);
}, 20);
