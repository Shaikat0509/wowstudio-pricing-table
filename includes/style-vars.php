<?php
/**
 * PHP twin of src/shared/style-vars.js: turns block attributes into CSS custom properties.
 *
 * @package WOWStudio_Pricing_Table
 */

defined( 'ABSPATH' ) || exit;

/**
 * Load the shared style map once.
 *
 * @return array
 */
function wowstudio_pricing_style_map() {
	static $map = null;
	if ( null === $map ) {
		$json = file_get_contents( __DIR__ . '/style-map.json' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local file.
		$map  = json_decode( $json, true );
	}
	return $map;
}

/**
 * preg_replace_callback helper: rgb()/rgba() match to #rrggbb or #rrggbbaa.
 *
 * @param array $m Regex matches (r, g, b, optional alpha).
 * @return string
 */
function wowstudio_pricing_rgba_to_hex( $m ) {
	$channel = function ( $v ) {
		$n = '%' === substr( $v, -1 ) ? (float) $v * 2.55 : (float) $v;
		return str_pad( dechex( (int) max( 0, min( 255, round( $n ) ) ) ), 2, '0', STR_PAD_LEFT );
	};
	$hex = '#' . $channel( $m[1] ) . $channel( $m[2] ) . $channel( $m[3] );
	if ( isset( $m[4] ) && '' !== $m[4] ) {
		$a    = '%' === substr( $m[4], -1 ) ? (float) $m[4] / 100 : (float) $m[4];
		$hex .= str_pad( dechex( (int) round( max( 0, min( 1, $a ) ) * 255 ) ), 2, '0', STR_PAD_LEFT );
	}
	return $hex;
}

/**
 * Remove characters that could break out of a style attribute, and normalise colours.
 *
 * @param mixed $value Raw value.
 * @return string
 */
function wowstudio_pricing_clean_css( $value ) {
	if ( is_array( $value ) || is_object( $value ) ) {
		return '';
	}
	$value = trim( preg_replace( '/[;{}<>\\\\]/', '', (string) $value ) );
	// WordPress strips inline-style values that contain "(" (except calc/var/min/max/clamp),
	// so convert rgb()/rgba() colours to #rrggbb(aa) hex, which always survives.
	$value = preg_replace_callback(
		'/rgba?\(\s*([\d.]+%?)\s*[, ]\s*([\d.]+%?)\s*[, ]\s*([\d.]+%?)\s*(?:[,\/]\s*([\d.]+%?)\s*)?\)/i',
		'wowstudio_pricing_rgba_to_hex',
		$value
	);
	if ( preg_match( '/(expression|javascript:|url\s*\()/i', $value ) ) {
		return '';
	}
	return $value;
}

/**
 * Build the CSS variable declarations for a block.
 *
 * @param array  $attributes Block attributes.
 * @param string $group      'table' or 'plan'.
 * @return string Declarations ready for a style attribute.
 */
function wowstudio_pricing_style_vars( $attributes, $group ) {
	$map    = wowstudio_pricing_style_map();
	$suffix = array(
		'desktop' => 'd',
		'tablet'  => 't',
		'mobile'  => 'm',
	);
	$vars   = array();
	$set    = function ( $name, $value ) use ( &$vars ) {
		$v = wowstudio_pricing_clean_css( $value );
		if ( '' !== $v ) {
			$vars[ '--wpt-' . $name ] = $v;
		}
	};
	$box    = function ( $b ) {
		if ( ! is_array( $b ) ) {
			return '';
		}
		$sides = array();
		foreach ( array( 'top', 'right', 'bottom', 'left' ) as $s ) {
			$sides[] = isset( $b[ $s ] ) ? wowstudio_pricing_clean_css( $b[ $s ] ) : '';
		}
		if ( '' === implode( '', $sides ) ) {
			return '';
		}
		return implode( ' ', array_map( fn( $s ) => '' === $s ? '0' : $s, $sides ) );
	};

	foreach ( $map[ $group ] as $entry ) {
		if ( ! isset( $attributes[ $entry['attr'] ] ) || '' === $attributes[ $entry['attr'] ] || null === $attributes[ $entry['attr'] ] ) {
			continue;
		}
		$value = $attributes[ $entry['attr'] ];
		switch ( $entry['type'] ) {
			case 'color':
			case 'value':
				foreach ( (array) $entry['vars'] as $name ) {
					$set( $name, $value );
				}
				break;
			case 'responsive':
				foreach ( $suffix as $device => $s ) {
					$set( $entry['vars'] . '-' . $s, $value[ $device ] ?? '' );
				}
				break;
			case 'box':
				foreach ( $suffix as $device => $s ) {
					$set( $entry['vars'] . '-' . $s, $box( $value[ $device ] ?? null ) );
				}
				break;
			case 'select':
				foreach ( $entry['vars'] as $name => $choices ) {
					$set( $name, $choices[ $value ] ?? '' );
				}
				break;
			case 'responsiveSelect':
				foreach ( $entry['vars'] as $name => $choices ) {
					foreach ( $suffix as $device => $s ) {
						if ( ! empty( $value[ $device ] ) ) {
							$set( $name . '-' . $s, $choices[ $value[ $device ] ] ?? '' );
						}
					}
				}
				break;
			case 'typography':
				if ( ! is_array( $value ) ) {
					break;
				}
				$p = $entry['vars'];
				$set( $p . '-ff', $value['fontFamily'] ?? '' );
				$set( $p . '-fw', $value['fontWeight'] ?? '' );
				$set( $p . '-tt', $value['textTransform'] ?? '' );
				$set( $p . '-fst', $value['fontStyle'] ?? '' );
				foreach ( array( 'fontSize' => 'fs', 'lineHeight' => 'lh', 'letterSpacing' => 'ls' ) as $key => $short ) {
					foreach ( $suffix as $device => $s ) {
						$set( $p . '-' . $short . '-' . $s, $value[ $key ][ $device ] ?? '' );
					}
				}
				break;
		}
	}

	$css = '';
	foreach ( $vars as $name => $v ) {
		$css .= $name . ':' . $v . ';';
	}
	return $css;
}
