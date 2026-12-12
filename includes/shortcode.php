<?php
/**
 * [wowstudio_pricing pattern="123"] — renders a synced pattern that holds a Pricing Table,
 * so the block can be placed in Elementor, classic content, widgets or any shortcode field.
 *
 * @package WOWStudioPricingTable
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Render the shortcode.
 *
 * @param array $atts Shortcode attributes.
 * @return string
 */
function wowstudio_pricing_shortcode( $atts ) {
	static $depth = 0;

	$atts = shortcode_atts( array( 'pattern' => 0 ), $atts, 'wowstudio_pricing' );
	$post = get_post( absint( $atts['pattern'] ) );

	if ( ! $post || 'wp_block' !== $post->post_type || 'publish' !== $post->post_status ) {
		return current_user_can( 'edit_posts' )
			? '<p><em>' . esc_html__( 'WOWStudio Pricing: pattern not found. Use the ID of a published synced pattern.', 'wowstudio-pricing-table' ) . '</em></p>'
			: '';
	}
	if ( ! empty( $post->post_password ) || $depth > 2 ) {
		return '';
	}

	++$depth;
	$html = do_blocks( $post->post_content );
	--$depth;

	return $html;
}
add_shortcode( 'wowstudio_pricing', 'wowstudio_pricing_shortcode' );

/**
 * Show the shortcode on the Patterns screen so it is easy to copy.
 *
 * @param array $columns Columns.
 * @return array
 */
function wowstudio_pricing_pattern_column( $columns ) {
	$columns['wowstudio_pricing'] = __( 'Pricing shortcode', 'wowstudio-pricing-table' );
	return $columns;
}
add_filter( 'manage_wp_block_posts_columns', 'wowstudio_pricing_pattern_column' );

/**
 * Column content.
 *
 * @param string $column  Column key.
 * @param int    $post_id Pattern ID.
 */
function wowstudio_pricing_pattern_column_value( $column, $post_id ) {
	if ( 'wowstudio_pricing' !== $column ) {
		return;
	}
	if ( has_block( 'wowstudio/pricing-table', (int) $post_id ) ) {
		echo '<code>[wowstudio_pricing pattern="' . (int) $post_id . '"]</code>';
	} else {
		echo '&mdash;';
	}
}
add_action( 'manage_wp_block_posts_custom_column', 'wowstudio_pricing_pattern_column_value', 10, 2 );

/**
 * Load the table's stylesheet and view module early when the current page uses the shortcode
 * (in its content or in Elementor data), so it never flashes unstyled and the import map is complete.
 */
function wowstudio_pricing_shortcode_early_style() {
	if ( ! is_singular() ) {
		return;
	}
	$post_id = get_queried_object_id();
	$haystack = (string) get_post_field( 'post_content', $post_id ) . (string) get_post_meta( $post_id, '_elementor_data', true );
	if ( false === strpos( $haystack, '[wowstudio_pricing' ) ) {
		return;
	}
	$block_type = WP_Block_Type_Registry::get_instance()->get_registered( 'wowstudio/pricing-table' );
	if ( ! $block_type ) {
		return;
	}
	foreach ( (array) $block_type->style_handles as $handle ) {
		wp_enqueue_style( $handle );
	}
	// The import map is printed in <head> on block themes, so the view module
	// (and its @wordpress/interactivity dependency) must be known before then.
	if ( function_exists( 'wp_enqueue_script_module' ) ) {
		foreach ( (array) $block_type->view_script_module_ids as $module_id ) {
			wp_enqueue_script_module( $module_id );
		}
	}
}
add_action( 'wp_enqueue_scripts', 'wowstudio_pricing_shortcode_early_style', 20 );
