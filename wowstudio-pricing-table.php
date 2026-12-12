<?php
/**
 * Plugin Name:       WOWStudio Pricing Table
 * Plugin URI:        https://wowstudio.dev/
 * Description:       A fully customizable pricing table block with a monthly / yearly toggle, rolling-digit price animation, responsive controls and per-element typography and colors.
 * Version:           1.2.2
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Shariful Islam Shaikat
 * Author URI:        https://shariful.wowstudio.dev/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       wowstudio-pricing-table
 *
 * @package WOWStudioPricingTable
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WOWSTUDIO_PRICING_VERSION', '1.2.2' );
define( 'WOWSTUDIO_PRICING_DIR', plugin_dir_path( __FILE__ ) );

require_once WOWSTUDIO_PRICING_DIR . 'includes/style-vars.php';
require_once WOWSTUDIO_PRICING_DIR . 'includes/icons.php';
require_once WOWSTUDIO_PRICING_DIR . 'includes/shortcode.php';

/**
 * Register the blocks.
 */
function wowstudio_pricing_register_blocks() {
	register_block_type( WOWSTUDIO_PRICING_DIR . 'build/pricing-table' );
	register_block_type( WOWSTUDIO_PRICING_DIR . 'build/pricing-plan' );
}
add_action( 'init', 'wowstudio_pricing_register_blocks' );

/**
 * Add a "WOWStudio" block category.
 *
 * @param array $categories Existing categories.
 * @return array
 */
function wowstudio_pricing_block_category( $categories ) {
	foreach ( $categories as $category ) {
		if ( isset( $category['slug'] ) && 'wowstudio' === $category['slug'] ) {
			return $categories;
		}
	}
	array_unshift(
		$categories,
		array(
			'slug'  => 'wowstudio',
			'title' => __( 'WOWStudio', 'wowstudio-pricing-table' ),
			'icon'  => null,
		)
	);
	return $categories;
}
add_filter( 'block_categories_all', 'wowstudio_pricing_block_category' );
