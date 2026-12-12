<?php
/**
 * Front-end render for wowstudio/pricing-plan.
 *
 * @package WOWStudio_Pricing_Table
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Unused.
 * @var WP_Block $block      Block instance (context comes from the parent table).
 */

defined( 'ABSPATH' ) || exit;

$wpt_ctx        = $block->context;
$wpt_toggle     = ! isset( $wpt_ctx['wowstudio/showToggle'] ) || ! empty( $wpt_ctx['wowstudio/showToggle'] );
$wpt_yearly_on  = $wpt_toggle && 'yearly' === ( $wpt_ctx['wowstudio/defaultPeriod'] ?? 'monthly' );
$wpt_currency   = $wpt_ctx['wowstudio/currency'] ?? '$';
$wpt_cur_after  = 'after' === ( $wpt_ctx['wowstudio/currencyPosition'] ?? 'before' );
$wpt_suffix_m   = $wpt_ctx['wowstudio/monthlySuffix'] ?? '/month';
$wpt_suffix_y   = $wpt_ctx['wowstudio/yearlySuffix'] ?? '/year';
$wpt_icon       = $wpt_ctx['wowstudio/featureIcon'] ?? 'check';

$wpt_monthly    = trim( (string) ( $attributes['monthlyPrice'] ?? '' ) );
$wpt_yearly     = trim( (string) ( $attributes['yearlyPrice'] ?? '' ) );
$wpt_yearly     = '' === $wpt_yearly ? $wpt_monthly : $wpt_yearly;
$wpt_shown      = $wpt_yearly_on ? $wpt_yearly : $wpt_monthly;
$wpt_featured   = ! empty( $attributes['featured'] );
$wpt_allowed    = array(
	'strong' => array(),
	'em'     => array(),
	'b'      => array(),
	'i'      => array(),
	'br'     => array(),
	'code'   => array(),
	's'      => array(),
	'mark'   => array( 'class' => true, 'style' => true ),
	'span'   => array( 'class' => true, 'style' => true ),
	'a'      => array( 'href' => true, 'target' => true, 'rel' => true ),
);

$wpt_spoken = function ( $price, $suffix ) use ( $wpt_currency, $wpt_cur_after ) {
	$amount = $wpt_cur_after ? $price . $wpt_currency : $wpt_currency . $price;
	$suffix = trim( str_replace( '/', ' ' . __( 'per', 'wowstudio-pricing-table' ) . ' ', (string) $suffix ) );
	return trim( $amount . ' ' . $suffix );
};

$wpt_currency_html = '' !== $wpt_currency ? '<span class="wpt-price__cur">' . esc_html( $wpt_currency ) . '</span>' : '';

$wpt_has_ribbon = $wpt_featured && '' !== trim( (string) ( $attributes['ribbonText'] ?? '' ) );
$wpt_wrapper    = get_block_wrapper_attributes(
	array(
		'class' => 'wpt-plan' . ( $wpt_featured ? ' is-featured' : '' ) . ( $wpt_has_ribbon ? ' has-ribbon' : '' ),
		'style' => wowstudio_pricing_style_vars( $attributes, 'plan' ),
	)
);
$wpt_target = ! empty( $attributes['buttonNewTab'] );
?>
<article <?php echo $wpt_wrapper; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by core. ?>>
	<?php if ( $wpt_has_ribbon ) : ?>
		<span class="wpt-ribbon"><?php echo esc_html( $attributes['ribbonText'] ); ?></span>
	<?php endif; ?>

	<div class="wpt-plan__head">
		<h3 class="wpt-plan__name"><?php echo wp_kses( $attributes['name'] ?? '', $wpt_allowed ); ?></h3>
		<?php if ( '' !== trim( wp_strip_all_tags( $attributes['description'] ?? '' ) ) ) : ?>
			<p class="wpt-plan__desc"><?php echo wp_kses( $attributes['description'], $wpt_allowed ); ?></p>
		<?php endif; ?>
	</div>

	<div class="wpt-price">
		<span class="wpt-price__visual" aria-hidden="true">
			<?php echo $wpt_cur_after ? '' : $wpt_currency_html; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>
			<span
				class="wpt-price__amount"
				data-monthly="<?php echo esc_attr( $wpt_monthly ); ?>"
				data-yearly="<?php echo esc_attr( $wpt_yearly ); ?>"
				data-wp-init="callbacks.initAmount"
				data-wp-watch="callbacks.updateAmount"
			><?php echo esc_html( $wpt_shown ); ?></span>
			<?php echo $wpt_cur_after ? $wpt_currency_html : ''; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>
			<span class="wpt-price__period">
				<span data-wp-bind--hidden="context.isYearly"<?php echo $wpt_yearly_on ? ' hidden' : ''; ?>><?php echo esc_html( $wpt_suffix_m ); ?></span>
				<?php if ( $wpt_toggle ) : ?>
					<span data-wp-bind--hidden="!context.isYearly"<?php echo $wpt_yearly_on ? '' : ' hidden'; ?>><?php echo esc_html( $wpt_suffix_y ); ?></span>
				<?php endif; ?>
			</span>
		</span>
		<span class="wpt-sr">
			<span data-wp-bind--hidden="context.isYearly"<?php echo $wpt_yearly_on ? ' hidden' : ''; ?>><?php echo esc_html( $wpt_spoken( $wpt_monthly, $wpt_suffix_m ) ); ?></span>
			<?php if ( $wpt_toggle ) : ?>
				<span data-wp-bind--hidden="!context.isYearly"<?php echo $wpt_yearly_on ? '' : ' hidden'; ?>><?php echo esc_html( $wpt_spoken( $wpt_yearly, $wpt_suffix_y ) ); ?></span>
			<?php endif; ?>
		</span>
	</div>

	<?php if ( '' !== trim( (string) ( $attributes['monthlyNote'] ?? '' ) ) ) : ?>
		<p class="wpt-price__note" data-wp-bind--hidden="context.isYearly"<?php echo $wpt_yearly_on ? ' hidden' : ''; ?>><?php echo wp_kses( $attributes['monthlyNote'], $wpt_allowed ); ?></p>
	<?php endif; ?>
	<?php if ( $wpt_toggle && '' !== trim( (string) ( $attributes['yearlyNote'] ?? '' ) ) ) : ?>
		<p class="wpt-price__note" data-wp-bind--hidden="!context.isYearly"<?php echo $wpt_yearly_on ? '' : ' hidden'; ?>><?php echo wp_kses( $attributes['yearlyNote'], $wpt_allowed ); ?></p>
	<?php endif; ?>

	<?php if ( ! empty( $attributes['features'] ) && is_array( $attributes['features'] ) ) : ?>
		<ul class="wpt-features">
			<?php foreach ( $attributes['features'] as $wpt_feature ) : ?>
				<?php
				if ( ! is_array( $wpt_feature ) || '' === trim( wp_strip_all_tags( $wpt_feature['text'] ?? '' ) ) ) {
					continue;
				}
				$wpt_inc = ! isset( $wpt_feature['included'] ) || ! empty( $wpt_feature['included'] );
				?>
				<li class="wpt-feature <?php echo $wpt_inc ? 'is-included' : 'is-excluded'; ?>">
					<span class="wpt-feature__icon"><?php echo wowstudio_pricing_icon( $wpt_inc ? $wpt_icon : 'excluded' ); // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG. ?></span>
					<span class="wpt-feature__text">
						<?php if ( ! $wpt_inc ) : ?>
							<span class="wpt-sr"><?php esc_html_e( 'Not included:', 'wowstudio-pricing-table' ); ?> </span>
						<?php endif; ?>
						<?php echo wp_kses( $wpt_feature['text'], $wpt_allowed ); ?>
					</span>
				</li>
			<?php endforeach; ?>
		</ul>
	<?php endif; ?>

	<?php if ( '' !== trim( wp_strip_all_tags( $attributes['buttonText'] ?? '' ) ) ) : ?>
		<div class="wpt-plan__cta">
			<a
				class="wpt-btn"
				href="<?php echo esc_url( $attributes['buttonUrl'] ?? '#' ); ?>"
				<?php echo $wpt_target ? 'target="_blank" rel="noopener"' : ''; ?>
			><?php echo wp_kses( $attributes['buttonText'], $wpt_allowed ); ?></a>
		</div>
	<?php endif; ?>
</article>
