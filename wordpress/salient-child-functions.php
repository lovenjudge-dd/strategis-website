<?php
/**
 * Strategis sections for the Salient CHILD theme.
 * Paste everything below into wp-content/themes/salient-child/functions.php (after the existing code),
 * and upload the 'strategis' folder to wp-content/themes/salient-child/strategis/
 * Usage: [strategis page="home"]  |  [strategis section="what-we-do"]  |  [strategis list="1"]
 * WPBakery: Add Element → Strategis → Strategis Section. Do not also activate the Strategis plugin.
 */


function strategis_sec_dir() { return (get_stylesheet_directory() . '/strategis/') . 'sections/'; }

function strategis_find_section($name) {
    $name = trim(str_replace(['..', '\\'], '', $name), '/');
    $dir  = strategis_sec_dir();
    if (strpos($name, '/') === false) $name = 'home/' . $name;      // default page: home
    list($page, $slug) = explode('/', $name, 2);
    $exact = "$dir$page/$slug.html";
    if (is_file($exact)) return $exact;
    $hits = glob("$dir$page/*-$slug.html");                          // allow "what-we-do" for "03-what-we-do"
    return $hits ? $hits[0] : false;
}

function strategis_list_sections() {
    $out = [];
    foreach (glob(strategis_sec_dir() . '*/*.html') as $f) {
        $page = basename(dirname($f));
        if ($page === 'global') continue;
        $slug = preg_replace('/^\d+-/', '', basename($f, '.html'));
        $out[] = ($page === 'home' ? '' : "$page/") . $slug;
    }
    return $out;
}

add_shortcode('strategis', function ($atts) {
    $a = shortcode_atts(['section' => '', 'page' => '', 'list' => ''], $atts, 'strategis');
    if ($a['page'] === '' && strpos($a['section'], 'page:') === 0) $a['page'] = substr($a['section'], 5);
    if ($a['page'] !== '') {                                            // whole page: Strategis header + every section in order
        $pg = preg_replace('/[^a-z0-9\-]/', '', $a['page']);
        $files = glob(strategis_sec_dir() . "$pg/*.html");
        if (!$files) return current_user_can('edit_posts') ? '<p><b>Strategis:</b> page "' . esc_html($pg) . '" not found.</p>' : '';
        sort($files);
        $hdr = strategis_sec_dir() . 'global/header.html';
        if (is_file($hdr) && strpos($pg, 'hero') === false) array_unshift($files, $hdr);
        wp_enqueue_style('strategis');  wp_enqueue_script('strategis');
        $out = '';
        foreach ($files as $f) $out .= strategis_render_file($f);
        return $out;
    }
    if ($a['list']) {
        return '<pre style="font:13px/1.6 monospace;background:#f3f4f6;padding:16px;border-radius:8px">'
             . esc_html(implode("\n", array_map(fn($s) => "[strategis section=\"$s\"]", strategis_list_sections()))) . '</pre>';
    }
    $file = strategis_find_section($a['section']);
    if (!$file) return current_user_can('edit_posts') ? '<p><b>Strategis:</b> section "' . esc_html($a['section']) . '" not found. Try [strategis list="1"].</p>' : '';
    wp_enqueue_style('strategis');  wp_enqueue_script('strategis');
    return strategis_render_file($file);
});

function strategis_render_file($file) {
    $html = file_get_contents($file);
    $html = preg_replace('/^<!--.*?-->\s*/s', '', $html);                       // drop the WPBakery note
    return str_replace('/wp-content/themes/salient-child/strategis/img/', (get_stylesheet_directory_uri() . '/strategis/') . 'img/', $html);
}

// full-page mode uses the Strategis header/footer, so hide Salient's own (same as the theme setup)
add_filter('body_class', function ($classes) {
    $post = get_post();
    if ($post && preg_match('/\[strategis[^\]]*(page=|section="page:)/', $post->post_content)) { $classes[] = 'lx-site'; $classes[] = 'lx-own-chrome'; }
    return $classes;
});

// ---- WPBakery element: Add Element → "Strategis" tab → "Strategis Section", pick a section from the dropdown
add_action('vc_before_init', function () {
    if (!function_exists('vc_map')) return;
    $opts = [];
    foreach (strategis_list_sections() as $s) {
        $label = ucwords(str_replace(['-', '/'], [' ', ' / '], $s));
        if (strpos($s, '/') === false) $label = 'Home / ' . $label;
        $opts[$label] = $s;
    }
    vc_map([
        'name'        => 'Strategis Section',
        'base'        => 'strategis',
        'category'    => 'Strategis',
        'description' => 'Pre-built Strategis section (HTML, CSS, animations)',
        'icon'        => 'icon-wpb-raw-html',
        'show_settings_on_create' => true,
        'params'      => [[
            'type'        => 'dropdown',
            'heading'     => 'Section',
            'param_name'  => 'section',
            'value'       => array_merge(['— Choose a section —' => '', 'FULL PAGE: Home (all sections)' => 'page:home', 'FULL PAGE: Services (all sections)' => 'page:services'], $opts),
            'admin_label' => true,
            'description' => 'Put this element in a row set to "Stretch row and content (no paddings)".',
        ]],
    ]);
});

// load assets only on pages that use the shortcode (safe for testing on a live site)
add_action('wp_enqueue_scripts', function () {
    $base = (get_stylesheet_directory_uri() . '/strategis/');  $dir = (get_stylesheet_directory() . '/strategis/');
    wp_register_style('strategis-fonts', 'https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap', [], null);
    wp_register_style('strategis', $base . 'css/strategis.css', ['strategis-fonts'], filemtime($dir . 'css/strategis.css'));
    wp_register_script('strategis', $base . 'js/strategis.js', [], filemtime($dir . 'js/strategis.js'), true);
    $post = get_post();
    if ($post && has_shortcode($post->post_content, 'strategis')) {
        wp_enqueue_style('strategis');  wp_enqueue_script('strategis');
    }
}, 100);
