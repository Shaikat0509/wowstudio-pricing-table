<?php
/**
 * Front-end render for wowstudio/pricing-table.
 *
 * @package WOWStudio_Pricing_Table
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Rendered inner blocks (the plans).
 * @var WP_Block $block      Block instance.
 */

defined( 'ABSPATH' ) || exit;

$wpt_show_toggle = ! empty( $attributes['showToggle'] );
$wpt_is_yearly   = $wpt_show_toggle && 'yearly' === ( $attributes['defaultPeriod'] ?? 'monthly' );
$wpt_monthly     = $attributes['monthlyLabel'] ?? __( 'Monthly', 'wowstudio-pricing-table' );
$wpt_yearly      = $attributes['yearlyLabel'] ?? __( 'Yearly', 'wowstudio-pricing-table' );
$wpt_badge       = $attributes['badgeText'] ?? '';
$wpt_style       = $attributes['toggleStyle'] ?? 'switch';
$wpt_plan_count  = is_array( $block->parsed_block['innerBlocks'] ?? null ) ? count( $block->parsed_block['innerBlocks'] ) : 3;

// Column defaults follow the number of plans unless the user set them.
$wpt_vars = wowstudio_pricing_style_vars( $attributes, 'table' );
if ( empty( $attributes['columns']['desktop'] ) ) {
	$wpt_vars .= '--wpt-cols-d:' . max( 1, min( 4, $wpt_plan_count ) ) . ';';
}
if ( empty( $attributes['columns']['tablet'] ) ) {
	$wpt_vars .= '--wpt-cols-t:' . max( 1, min( 2, $wpt_plan_count ) ) . ';';
}

$wpt_classes = array(
	'wpt-table',
	'wpt-hover-' . sanitize_html_class( $attributes['hoverEffect'] ?? 'lift' ),
	'wpt-btn-' . sanitize_html_class( $attributes['buttonStyle'] ?? 'solid' ),
	'wpt-btn-width-' . sanitize_html_class( $attributes['buttonWidth'] ?? 'full' ),
	'wpt-anim-' . sanitize_html_class( $attributes['animation'] ?? 'roll' ),
	'wpt-ribbon-' . sanitize_html_class( $attributes['ribbonStyle'] ?? 'pill' ),
);
if ( ! empty( $attributes['equalHeight'] ) ) {
	$wpt_classes[] = 'is-equal-height';
}

$wpt_context = array(
	'isYearly'        => $wpt_is_yearly,
	'announcement'    => '',
	'announceMonthly' => sprintf(
		/* translators: %s: monthly billing label */
		__( 'Showing %s prices', 'wowstudio-pricing-table' ),
		wp_strip_all_tags( $wpt_monthly )
	),
	'announceYearly'  => sprintf(
		/* translators: %s: yearly billing label */
		__( 'Showing %s prices', 'wowstudio-pricing-table' ),
		wp_strip_all_tags( $wpt_yearly )
	),
	'animation'       => $attributes['animation'] ?? 'roll',
);

$wpt_wrapper = get_block_wrapper_attributes(
	array(
		'class' => implode( ' ', $wpt_classes ),
		'style' => $wpt_vars,
	)
);
$wpt_badge_html = '' !== trim( (string) $wpt_badge ) ? '<span class="wpt-badge">' . esc_html( $wpt_badge ) . '</span>' : '';
?>
<div
	<?php echo $wpt_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by core. ?>
	data-wp-interactive="wowstudio/pricing"
	<?php echo wp_interactivity_data_wp_context( $wpt_context ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by core. ?>
>
	<?php if ( $wpt_show_toggle ) : ?>
		<div class="wpt-toggle-wrap">
			<?php if ( 'segmented' === $wpt_style ) : ?>
				<div class="wpt-segmented" role="group" aria-label="<?php esc_attr_e( 'Billing period', 'wowstudio-pricing-table' ); ?>">
					<button type="button" class="wpt-segment" data-wp-on--click="actions.setMonthly" data-wp-bind--aria-pressed="!context.isYearly">
						<?php echo esc_html( $wpt_monthly ); ?>
					</button>
					<button type="button" class="wpt-segment" data-wp-on--click="actions.setYearly" data-wp-bind--aria-pressed="context.isYearly">
						<?php echo esc_html( $wpt_yearly ); ?><?php echo $wpt_badge_html; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>
					</button>
				</div>
			<?php else : ?>
				<div class="wpt-toggle">
					<span class="wpt-toggle__label" data-wp-on--click="actions.setMonthly" data-wp-class--is-active="!context.isYearly" aria-hidden="true"><?php echo esc_html( $wpt_monthly ); ?></span>
					<button
						type="button"
						class="wpt-switch"
						role="switch"
						aria-label="<?php echo esc_attr( sprintf( /* translators: %s: yearly billing label */ __( '%s billing', 'wowstudio-pricing-table' ), wp_strip_all_tags( $wpt_yearly ) ) ); ?>"
						data-wp-bind--aria-checked="context.isYearly"
						data-wp-on--click="actions.toggle"
					><span class="wpt-switch__thumb"></span></button>
					<span class="wpt-toggle__label" data-wp-on--click="actions.setYearly" data-wp-class--is-active="context.isYearly" aria-hidden="true"><?php echo esc_html( $wpt_yearly ); ?></span>
					<?php echo $wpt_badge_html; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>
				</div>
			<?php endif; ?>
		</div>
		<p class="wpt-sr" aria-live="polite" data-wp-text="context.announcement"></p>
	<?php endif; ?>
	<div class="wpt-plans">
		<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput -- rendered inner blocks. ?>
	</div>
</div>
