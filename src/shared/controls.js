/**
 * Shared inspector controls: device switcher, responsive wrappers, typography, colors, spacing.
 */
import { __, sprintf } from '@wordpress/i18n';
import { useSelect, useDispatch } from '@wordpress/data';
import { useSettings } from '@wordpress/block-editor';
import {
	Button,
	ColorPalette,
	Dropdown,
	RangeControl,
	SelectControl,
	BaseControl,
	__experimentalUnitControl as UnitControl,
	__experimentalBoxControl as BoxControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
import { desktop, tablet, mobile, typography as typographyIcon, reset } from '@wordpress/icons';
import { DEVICES } from './style-vars';

const DEVICE_ICONS = { desktop, tablet, mobile };
const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'wowstudio-pricing-table' ),
	tablet: __( 'Tablet', 'wowstudio-pricing-table' ),
	mobile: __( 'Mobile', 'wowstudio-pricing-table' ),
};

/**
 * Current editor preview device, kept in sync with the editor's own device switcher.
 */
export function useDevice() {
	const device = useSelect( ( select ) => {
		const editor = select( 'core/editor' );
		if ( editor?.getDeviceType ) {
			return editor.getDeviceType();
		}
		return select( 'core/edit-post' )?.__experimentalGetPreviewDeviceType?.() || 'Desktop';
	}, [] );
	const editorActions = useDispatch( 'core/editor' );
	const postActions = useDispatch( 'core/edit-post' );
	const setDevice = ( d ) => {
		const type = d.charAt( 0 ).toUpperCase() + d.slice( 1 );
		if ( editorActions?.setDeviceType ) {
			editorActions.setDeviceType( type );
		} else {
			postActions?.__experimentalSetPreviewDeviceType?.( type );
		}
	};
	return [ ( device || 'Desktop' ).toLowerCase(), setDevice ];
}

export function DeviceSwitcher() {
	const [ device, setDevice ] = useDevice();
	return (
		<div className="wpt-device-switcher" role="group" aria-label={ __( 'Preview device', 'wowstudio-pricing-table' ) }>
			{ DEVICES.map( ( d ) => (
				<Button
					key={ d }
					size="small"
					icon={ DEVICE_ICONS[ d ] }
					label={ DEVICE_LABELS[ d ] }
					isPressed={ device === d }
					onClick={ () => setDevice( d ) }
				/>
			) ) }
		</div>
	);
}

/**
 * Wrapper that shows a label with the device switcher and renders the control for the active device.
 */
export function ResponsiveControl( { label, children, help } ) {
	const [ device ] = useDevice();
	return (
		<BaseControl __nextHasNoMarginBottom className="wpt-responsive-control" help={ help }>
			<div className="wpt-responsive-control__head">
				<span className="wpt-control-label">{ label }</span>
				<DeviceSwitcher />
			</div>
			{ children( device ) }
		</BaseControl>
	);
}

export const setResponsive = ( value, device, next ) => {
	const out = { ...( value || {} ), [ device ]: next };
	if ( next === '' || next === undefined || next === null ) {
		delete out[ device ];
	}
	return out;
};

const placeholderFor = ( value, device ) => {
	if ( device === 'mobile' ) {
		return value?.tablet || value?.desktop || '';
	}
	if ( device === 'tablet' ) {
		return value?.desktop || '';
	}
	return '';
};

export function ResponsiveUnit( { label, value, onChange, units, help } ) {
	return (
		<ResponsiveControl label={ label } help={ help }>
			{ ( device ) => (
				<UnitControl
					__next40pxDefaultSize
					value={ value?.[ device ] || '' }
					placeholder={ placeholderFor( value, device ) }
					units={ units }
					onChange={ ( v ) => onChange( setResponsive( value, device, v ) ) }
				/>
			) }
		</ResponsiveControl>
	);
}

export function ResponsiveRange( { label, value, onChange, min, max, fallback } ) {
	return (
		<ResponsiveControl label={ label }>
			{ ( device ) => (
				<RangeControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					value={ value?.[ device ] ? Number( value[ device ] ) : undefined }
					initialPosition={ fallback?.[ device ] }
					min={ min }
					max={ max }
					allowReset
					onChange={ ( v ) => onChange( setResponsive( value, device, v === undefined ? '' : String( v ) ) ) }
				/>
			) }
		</ResponsiveControl>
	);
}

export function ResponsiveAlign( { label, value, onChange } ) {
	return (
		<ResponsiveControl label={ label }>
			{ ( device ) => (
				<ToggleGroupControl
					__nextHasNoMarginBottom
					__next40pxDefaultSize
					hideLabelFromVision
					label={ label }
					isBlock
					value={ value?.[ device ] || '' }
					onChange={ ( v ) => onChange( setResponsive( value, device, v ) ) }
				>
					<ToggleGroupControlOption value="left" label={ __( 'Left', 'wowstudio-pricing-table' ) } />
					<ToggleGroupControlOption value="center" label={ __( 'Center', 'wowstudio-pricing-table' ) } />
					<ToggleGroupControlOption value="right" label={ __( 'Right', 'wowstudio-pricing-table' ) } />
				</ToggleGroupControl>
			) }
		</ResponsiveControl>
	);
}

export function ResponsiveBox( { label, value, onChange } ) {
	return (
		<ResponsiveControl label={ label }>
			{ ( device ) => (
				<BoxControl
					__next40pxDefaultSize
					label={ label }
					values={ value?.[ device ] }
					onChange={ ( v ) => onChange( setResponsive( value, device, v ) ) }
					allowReset
				/>
			) }
		</ResponsiveControl>
	);
}

/**
 * Color row: label + swatch that opens the theme palette and a custom picker.
 */
function colorName( value, palette ) {
	if ( ! value ) {
		return __( 'Default', 'wowstudio-pricing-table' );
	}
	const match = ( palette || [] ).find( ( c ) => c.color?.toLowerCase() === value.toLowerCase() );
	if ( match?.name ) {
		return match.name;
	}
	return value.startsWith( '#' ) ? value.toUpperCase() : __( 'Custom', 'wowstudio-pricing-table' );
}

export function ColorControl( { label, value, onChange } ) {
	const [ palette ] = useSettings( 'color.palette' );
	return (
		<div className="wpt-color-row">
			<Dropdown
				className="wpt-color-row__dropdown"
				popoverProps={ { placement: 'left-start', offset: 36 } }
				renderToggle={ ( { isOpen, onToggle } ) => (
					<Button
						className={ `wpt-color-row__toggle${ isOpen ? ' is-open' : '' }` }
						onClick={ onToggle }
						aria-expanded={ isOpen }
						aria-label={ sprintf(
							/* translators: 1: setting name, 2: current color or "not set" */
							__( '%1$s color: %2$s', 'wowstudio-pricing-table' ),
							label,
							value || __( 'not set', 'wowstudio-pricing-table' )
						) }
					>
						<span className={ `wpt-swatch${ value ? '' : ' is-empty' }` } aria-hidden="true">
							{ value && <span style={ { background: value } } /> }
						</span>
						<span className="wpt-color-row__label">{ label }</span>
						<span className="wpt-color-row__value" aria-hidden="true">
							{ colorName( value, palette ) }
						</span>
					</Button>
				) }
				renderContent={ () => (
					<div className="wpt-color-popover">
						<ColorPalette
							colors={ palette || [] }
							value={ value || undefined }
							onChange={ ( v ) => onChange( v || '' ) }
							enableAlpha
							clearable
							__experimentalIsRenderedInSidebar
						/>
					</div>
				) }
			/>
		</div>
	);
}

/**
 * Several color rows grouped together.
 */
export function ColorGroup( { items, attributes, setAttributes } ) {
	return (
		<div className="wpt-color-group">
			{ items.map( ( [ attr, label ] ) => (
				<ColorControl
					key={ attr }
					label={ label }
					value={ attributes[ attr ] }
					onChange={ ( v ) => setAttributes( { [ attr ]: v } ) }
				/>
			) ) }
		</div>
	);
}

const FONT_WEIGHTS = [ '', '300', '400', '500', '600', '700', '800', '900' ];

/**
 * Typography popover: family, responsive size / line height / letter spacing, weight, transform, style.
 */
export function TypographyControl( { label, value = {}, onChange } ) {
	const [ fontFamilies ] = useSettings( 'typography.fontFamilies' );
	const families = [];
	if ( fontFamilies ) {
		[ 'theme', 'custom', 'default' ].forEach( ( origin ) => ( fontFamilies[ origin ] || [] ).forEach( ( f ) => families.push( f ) ) );
		if ( Array.isArray( fontFamilies ) ) {
			fontFamilies.forEach( ( f ) => families.push( f ) );
		}
	}
	const update = ( key, v ) => {
		const next = { ...value, [ key ]: v };
		if ( v === '' || v === undefined || ( typeof v === 'object' && ! Object.keys( v ).length ) ) {
			delete next[ key ];
		}
		onChange( next );
	};
	const hasValue = value && Object.keys( value ).length > 0;

	return (
		<div className="wpt-typo-row">
			<span className="wpt-typo-row__label">{ label }</span>
			<div className="wpt-typo-row__actions">
				{ hasValue && (
					<Button size="small" icon={ reset } label={ __( 'Reset', 'wowstudio-pricing-table' ) } onClick={ () => onChange( {} ) } />
				) }
				<Dropdown
					popoverProps={ { placement: 'left-start', offset: 36 } }
					contentClassName="wpt-typo-popover"
					renderToggle={ ( { isOpen, onToggle } ) => (
						<Button
							size="small"
							icon={ typographyIcon }
							isPressed={ isOpen || hasValue }
							onClick={ onToggle }
							aria-expanded={ isOpen }
							label={ sprintf(
								/* translators: %s: element name */
								__( '%s typography', 'wowstudio-pricing-table' ),
								label
							) }
						/>
					) }
					renderContent={ () => (
						<div className="wpt-typo-popover__inner">
							<SelectControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Font family', 'wowstudio-pricing-table' ) }
								value={ value.fontFamily || '' }
								options={ [
									{ label: __( 'Default', 'wowstudio-pricing-table' ), value: '' },
									...families.map( ( f ) => ( { label: f.name, value: f.fontFamily } ) ),
								] }
								onChange={ ( v ) => update( 'fontFamily', v ) }
							/>
							<ResponsiveUnit
								label={ __( 'Size', 'wowstudio-pricing-table' ) }
								value={ value.fontSize }
								units={ [ { value: 'px', label: 'px' }, { value: 'rem', label: 'rem' }, { value: 'em', label: 'em' }, { value: 'vw', label: 'vw' } ] }
								onChange={ ( v ) => update( 'fontSize', v ) }
							/>
							<div className="wpt-two-col">
								<SelectControl
									__nextHasNoMarginBottom
									__next40pxDefaultSize
									label={ __( 'Weight', 'wowstudio-pricing-table' ) }
									value={ value.fontWeight || '' }
									options={ FONT_WEIGHTS.map( ( w ) => ( { label: w || __( 'Default', 'wowstudio-pricing-table' ), value: w } ) ) }
									onChange={ ( v ) => update( 'fontWeight', v ) }
								/>
								<SelectControl
									__nextHasNoMarginBottom
									__next40pxDefaultSize
									label={ __( 'Style', 'wowstudio-pricing-table' ) }
									value={ value.fontStyle || '' }
									options={ [
										{ label: __( 'Default', 'wowstudio-pricing-table' ), value: '' },
										{ label: __( 'Normal', 'wowstudio-pricing-table' ), value: 'normal' },
										{ label: __( 'Italic', 'wowstudio-pricing-table' ), value: 'italic' },
									] }
									onChange={ ( v ) => update( 'fontStyle', v ) }
								/>
							</div>
							<SelectControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Letter case', 'wowstudio-pricing-table' ) }
								value={ value.textTransform || '' }
								options={ [
									{ label: __( 'Default', 'wowstudio-pricing-table' ), value: '' },
									{ label: __( 'None', 'wowstudio-pricing-table' ), value: 'none' },
									{ label: __( 'Uppercase', 'wowstudio-pricing-table' ), value: 'uppercase' },
									{ label: __( 'Lowercase', 'wowstudio-pricing-table' ), value: 'lowercase' },
									{ label: __( 'Capitalize', 'wowstudio-pricing-table' ), value: 'capitalize' },
								] }
								onChange={ ( v ) => update( 'textTransform', v ) }
							/>
							<ResponsiveUnit
								label={ __( 'Line height', 'wowstudio-pricing-table' ) }
								value={ value.lineHeight }
								units={ [ { value: 'em', label: 'em' }, { value: 'px', label: 'px' } ] }
								onChange={ ( v ) => update( 'lineHeight', v ) }
							/>
							<ResponsiveUnit
								label={ __( 'Letter spacing', 'wowstudio-pricing-table' ) }
								value={ value.letterSpacing }
								units={ [ { value: 'px', label: 'px' }, { value: 'em', label: 'em' } ] }
								onChange={ ( v ) => update( 'letterSpacing', v ) }
							/>
						</div>
					) }
				/>
			</div>
		</div>
	);
}

export const SHADOW_OPTIONS = [
	{ label: __( 'Default', 'wowstudio-pricing-table' ), value: '' },
	{ label: __( 'None', 'wowstudio-pricing-table' ), value: 'none' },
	{ label: __( 'Soft', 'wowstudio-pricing-table' ), value: 'soft' },
	{ label: __( 'Medium', 'wowstudio-pricing-table' ), value: 'medium' },
	{ label: __( 'Strong', 'wowstudio-pricing-table' ), value: 'strong' },
	{ label: __( 'Glow', 'wowstudio-pricing-table' ), value: 'glow' },
];
