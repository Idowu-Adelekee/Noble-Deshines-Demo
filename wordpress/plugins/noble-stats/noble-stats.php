<?php
/**
 * Plugin Name: Noble Deshines Statistics
 * Description: Private visitor statistics for nobledeshines.com: page views, visitors, top pages, where visitors come from and their devices. No cookies, no third parties, and IP addresses are never stored.
 * Version: 1.0.0
 * Author: Noble Deshines
 */

if (!defined('ABSPATH')) {
    exit;
}

const NOBLE_STATS_SITE = 'https://nobledeshines.com';

function noble_stats_table(): string
{
    global $wpdb;
    return $wpdb->prefix . 'noble_hits';
}

/* ---------- table ---------- */
function noble_stats_install()
{
    global $wpdb;
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $t = noble_stats_table();
    $c = $wpdb->get_charset_collate();
    dbDelta("CREATE TABLE $t (
        id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
        day date NOT NULL,
        path varchar(191) NOT NULL DEFAULT '/',
        ref varchar(191) NOT NULL DEFAULT '',
        device varchar(10) NOT NULL DEFAULT 'desktop',
        visitor char(16) NOT NULL DEFAULT '',
        PRIMARY KEY  (id),
        KEY day (day),
        KEY day_path (day, path)
    ) $c;");
    update_option('noble_stats_db', '1', false);
}
register_activation_hook(__FILE__, 'noble_stats_install');
add_action('init', function () {
    if (get_option('noble_stats_db') !== '1') noble_stats_install(); // also covers must-use installs
});

/* ---------- recording a page view (called by the website) ---------- */
add_action('rest_api_init', function () {
    register_rest_route('noble/v1', '/hit', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $req) {
            global $wpdb;
            $ua = (string) ($_SERVER['HTTP_USER_AGENT'] ?? '');
            if ($ua === '' || preg_match('/bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor|curl|wget|python|facebookexternalhit|whatsapp/i', $ua)) {
                return new WP_REST_Response(null, 204);
            }
            $path = '/' . ltrim(substr(sanitize_text_field((string) $req->get_param('p')), 0, 180), '/');
            $path = preg_replace('/[?#].*$/', '', $path);
            $ref = '';
            $r = (string) $req->get_param('r');
            if ($r !== '') {
                $host = wp_parse_url($r, PHP_URL_HOST);
                if ($host && stripos($host, 'nobledeshines.com') === false) $ref = substr(preg_replace('/^www\./', '', strtolower($host)), 0, 180);
            }
            $device = preg_match('/iPad|Tablet/i', $ua) ? 'tablet' : (preg_match('/Mobi|Android|iPhone/i', $ua) ? 'mobile' : 'desktop');
            $day = current_time('Y-m-d');
            // a daily-changing anonymous key: lets us count visitors without storing IPs or using cookies
            $ip = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '');
            $visitor = substr(hash('sha256', $day . '|' . trim(explode(',', $ip)[0]) . '|' . $ua . '|' . wp_salt('auth')), 0, 16);
            $wpdb->insert(noble_stats_table(), ['day' => $day, 'path' => $path, 'ref' => $ref, 'device' => $device, 'visitor' => $visitor]);
            return new WP_REST_Response(null, 204);
        },
    ]);
});

/* ---------- reading ---------- */
function noble_stats_summary(int $days): array
{
    global $wpdb;
    $t = noble_stats_table();
    $from = gmdate('Y-m-d', strtotime(current_time('Y-m-d') . ' -' . ($days - 1) . ' days'));
    $tot = $wpdb->get_row($wpdb->prepare("SELECT COUNT(*) views, COUNT(DISTINCT day, visitor) visitors FROM $t WHERE day >= %s", $from), ARRAY_A);
    $daily = $wpdb->get_results($wpdb->prepare("SELECT day, COUNT(*) views, COUNT(DISTINCT visitor) visitors FROM $t WHERE day >= %s GROUP BY day ORDER BY day", $from), ARRAY_A);
    $pages = $wpdb->get_results($wpdb->prepare("SELECT path, COUNT(*) views FROM $t WHERE day >= %s GROUP BY path ORDER BY views DESC LIMIT 10", $from), ARRAY_A);
    $refs = $wpdb->get_results($wpdb->prepare("SELECT ref, COUNT(*) views FROM $t WHERE day >= %s AND ref <> '' GROUP BY ref ORDER BY views DESC LIMIT 10", $from), ARRAY_A);
    $dev = $wpdb->get_results($wpdb->prepare("SELECT device, COUNT(*) views FROM $t WHERE day >= %s GROUP BY device ORDER BY views DESC", $from), ARRAY_A);
    return ['from' => $from, 'views' => (int) ($tot['views'] ?? 0), 'visitors' => (int) ($tot['visitors'] ?? 0), 'daily' => $daily, 'pages' => $pages, 'refs' => $refs, 'devices' => $dev];
}

function noble_stats_render(int $days, bool $compact = false)
{
    $s = noble_stats_summary($days);
    $today = noble_stats_summary(1);
    $max = 1;
    $byDay = [];
    foreach ($s['daily'] as $d) { $byDay[$d['day']] = $d; $max = max($max, (int) $d['views']); }
    echo '<div class="noble-stats">';
    echo '<div class="ns-cards">';
    foreach ([['Visitors today', $today['visitors']], ['Page views today', $today['views']], ["Visitors, last $days days", $s['visitors']], ["Page views, last $days days", $s['views']]] as [$l, $v]) {
        echo '<div class="ns-card"><span>' . esc_html($l) . '</span><strong>' . number_format_i18n($v) . '</strong></div>';
    }
    echo '</div>';
    // daily bars
    echo '<h3>Page views per day</h3><div class="ns-bars">';
    for ($i = $days - 1; $i >= 0; $i--) {
        $day = gmdate('Y-m-d', strtotime(current_time('Y-m-d') . " -$i days"));
        $v = (int) ($byDay[$day]['views'] ?? 0);
        $h = $v ? max(4, round($v / $max * 100)) : 2;
        echo '<span title="' . esc_attr(date_i18n('j M', strtotime($day)) . ': ' . $v . ' views, ' . (int) ($byDay[$day]['visitors'] ?? 0) . ' visitors') . '" style="height:' . $h . '%"></span>';
    }
    echo '</div>';
    if ($compact) {
        echo '<p><a href="' . esc_url(admin_url('admin.php?page=noble-stats')) . '">See all statistics &rarr;</a></p></div>';
        return;
    }
    $table = function ($title, $rows, $key, $label, $link = false) {
        echo '<div class="ns-col"><h3>' . esc_html($title) . '</h3><table class="widefat striped"><thead><tr><th>' . esc_html($label) . '</th><th style="text-align:right">Views</th></tr></thead><tbody>';
        if (!$rows) echo '<tr><td colspan="2">Nothing yet.</td></tr>';
        foreach ($rows as $r) {
            $name = esc_html($r[$key]);
            if ($link) $name = '<a href="' . esc_url(NOBLE_STATS_SITE . $r[$key]) . '" target="_blank">' . $name . '</a>';
            echo '<tr><td>' . $name . '</td><td style="text-align:right">' . number_format_i18n((int) $r['views']) . '</td></tr>';
        }
        echo '</tbody></table></div>';
    };
    echo '<div class="ns-grid">';
    $table('Top pages', $s['pages'], 'path', 'Page', true);
    $table('Where visitors come from', $s['refs'], 'ref', 'Website');
    $table('Devices', $s['devices'], 'device', 'Device');
    echo '</div></div>';
}

function noble_stats_css()
{
    echo '<style>
    .noble-stats h3{margin:22px 0 10px}
    .ns-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
    .ns-card{background:#fff;border:1px solid #dcdcde;border-radius:10px;padding:14px 16px}
    .ns-card span{display:block;color:#646970;font-size:12px}
    .ns-card strong{display:block;font-size:26px;line-height:1.3;color:#050020}
    .ns-bars{display:flex;align-items:flex-end;gap:3px;height:120px;background:#fff;border:1px solid #dcdcde;border-radius:10px;padding:12px}
    .ns-bars span{flex:1;background:#f82bfb;border-radius:3px 3px 0 0;min-width:3px}
    .ns-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}
    </style>';
}

/* ---------- where to see it: Dashboard widget + Statistics screen ---------- */
add_action('wp_dashboard_setup', function () {
    wp_add_dashboard_widget('noble_stats_widget', 'Website visitors (nobledeshines.com)', function () {
        noble_stats_css();
        noble_stats_render(14, true);
    });
});
add_action('admin_menu', function () {
    add_menu_page('Statistics', 'Statistics', 'edit_posts', 'noble-stats', function () {
        $days = in_array((int) ($_GET['days'] ?? 30), [7, 30, 90], true) ? (int) $_GET['days'] : 30;
        echo '<div class="wrap"><h1>Website statistics</h1>';
        echo '<p>Visitors to <a href="' . esc_url(NOBLE_STATS_SITE) . '" target="_blank">nobledeshines.com</a>. Private and cookie-free: no IP addresses are stored, and a visitor is counted once per day.</p><p>';
        foreach ([7, 30, 90] as $d) {
            $cls = $d === $days ? 'button button-primary' : 'button';
            echo '<a class="' . $cls . '" href="' . esc_url(admin_url('admin.php?page=noble-stats&days=' . $d)) . '">Last ' . $d . ' days</a> ';
        }
        echo '</p>';
        noble_stats_css();
        noble_stats_render($days);
        echo '</div>';
    }, 'dashicons-chart-bar', 3);
});

/* keep the table small: drop page views older than 13 months, once a day */
add_action('noble_stats_cleanup', function () {
    global $wpdb;
    $t = noble_stats_table();
    $wpdb->query($wpdb->prepare("DELETE FROM $t WHERE day < %s", gmdate('Y-m-d', strtotime('-13 months'))));
});
add_action('init', function () {
    if (!wp_next_scheduled('noble_stats_cleanup')) wp_schedule_event(time() + 3600, 'daily', 'noble_stats_cleanup');
});
