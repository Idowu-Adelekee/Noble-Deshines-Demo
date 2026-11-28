<?php
/**
 * Plugin Name: Noble Deshines Headless
 * Description: cms.nobledeshines.com is only the blog editor and API for nobledeshines.com. Visitors who open the CMS front end are sent to the matching page on the main site; comments are switched off (the site has none).
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

const NOBLE_SITE = 'https://nobledeshines.com';

/* Send front-end visits to the live site; keep wp-admin, login, REST, cron, AJAX and media working. */
add_action('template_redirect', function () {
    if (is_admin() || wp_doing_ajax() || wp_doing_cron() || (defined('REST_REQUEST') && REST_REQUEST) || is_preview()) {
        return;
    }
    $target = NOBLE_SITE . '/';
    if (is_singular('post')) {
        $target = NOBLE_SITE . '/blog/' . get_post_field('post_name', get_queried_object_id()) . '/';
    } elseif (is_home() || is_archive() || is_search()) {
        $target = NOBLE_SITE . '/blog/';
    }
    wp_redirect($target, 301);
    exit;
});

/* "View post" links in wp-admin open the live article. */
add_filter('post_link', function ($url, $post) {
    return $post->post_status === 'publish' ? NOBLE_SITE . '/blog/' . $post->post_name . '/' : $url;
}, 10, 2);

/* No comments anywhere. */
add_filter('comments_open', '__return_false', 20);
add_filter('pings_open', '__return_false', 20);
add_filter('comments_array', '__return_empty_array', 10);
add_action('admin_menu', function () {
    remove_menu_page('edit-comments.php');
});
add_action('init', function () {
    remove_post_type_support('post', 'comments');
    remove_post_type_support('post', 'trackbacks');
}, 100);

/* Short explainer on the dashboard. */
add_action('wp_dashboard_setup', function () {
    wp_add_dashboard_widget('noble_headless_help', 'Noble Deshines blog', function () {
        echo '<p>Posts published here appear on <a href="' . esc_url(NOBLE_SITE . '/blog/') . '" target="_blank">nobledeshines.com/blog</a> within about a minute.</p>';
        echo '<ul style="list-style:disc;padding-left:18px">';
        echo '<li><strong>Featured image</strong>: the cover on the blog and in link previews (landscape, at least 1200px wide).</li>';
        echo '<li><strong>Excerpt</strong>: the intro line under the title and the Google description (about 150 characters).</li>';
        echo '<li><strong>Category</strong>: the label above the title. <strong>Tags</strong>: shown at the end of the article.</li>';
        echo '<li>Use Heading 2 for section titles, plus lists and quotes as needed.</li>';
        echo '</ul>';
    });
});
