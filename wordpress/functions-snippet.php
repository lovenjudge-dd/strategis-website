<?php
/**
 * Strategis — add to the Salient CHILD theme's functions.php
 * Files: wp-content/themes/salient-child/strategis/{css,js,img}
 */
add_action('wp_enqueue_scripts', function () {
    $base = get_stylesheet_directory_uri() . '/strategis';
    $dir  = get_stylesheet_directory() . '/strategis';
    wp_enqueue_style('strategis-fonts',
        'https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap', [], null);
    // load after Salient's own CSS (priority 100 below), cache-busted by file time
    wp_enqueue_style('strategis', "$base/css/strategis.css", ['strategis-fonts'], filemtime("$dir/css/strategis.css"));
    wp_enqueue_script('strategis', "$base/js/strategis.js", [], filemtime("$dir/js/strategis.js"), true);
}, 100);

// body classes: lx-own-chrome hides Salient's header/footer because the pages use the Strategis header/footer rows.
// Remove 'lx-own-chrome' if you keep Salient's header and footer instead.
add_filter('body_class', function ($classes) {
    $classes[] = 'lx-site';
    $classes[] = 'lx-own-chrome';
    return $classes;
});
