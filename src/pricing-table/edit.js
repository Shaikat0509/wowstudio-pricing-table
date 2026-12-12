import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	BlockControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	TextControl,
	SelectControl,
	ToolbarGroup,
	ToolbarButton,
	Button,
	RangeControl,
	__experimentalUnitControl as UnitControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import { plus } from '@wordpress/icons';

import { getStyleVars } from '../shared/style-vars';
import {
	ResponsiveRange,
	ResponsiveUnit,
	ResponsiveAlign,
	ResponsiveBox,
	TypographyControl,
	ColorGroup,
	SHADOW_OPTIONS,
} from '../shared/controls';

const PX = [ { value: 'px', label: 'px' }, { value: 'em', label: 'em' }, { value: 'rem', label: 'rem' } ];

const TEMPLATE = [
	[
		'wowstudio/pricing-plan',
		{
			name: 'Starter',
			description: 'For individuals launching their first site.',
			monthlyPrice: '19',
			yearlyPrice: '182',
			monthlyNote: 'Billed monthly',
			yearlyNote: 'Billed yearly — 2 months free',
			features: [
				{ text: '1 website', included: true },
				{ text: '10 GB storage', included: true },
				{ text: 'Email support', included: true },
				{ text: 'Custom domain', included: false },
			],
			buttonText: 'Start free trial',
		},
	],
	[
		'wowstudio/pricing-plan',
		{
			name: 'Pro',
			description: 'For growing teams that need more room.',
			monthlyPrice: '49',
			yearlyPrice: '470',
			monthlyNote: 'Billed monthly',
			yearlyNote: 'Billed yearly — 2 months free',
			features: [
				{ text: '10 websites', included: true },
				{ text: '100 GB storage', included: true },
				{ text: 'Priority support', included: true },
				{ text: 'Custom domain', included: true },
			],
			buttonText: 'Get Pro',
			featured: true,
		},
	],
	[
		'wowstudio/pricing-plan',
		{
			name: 'Agency',
			description: 'For agencies running many client sites.',
			monthlyPrice: '99',
			yearlyPrice: '950',
			monthlyNote: 'Billed monthly',
			yearlyNote: 'Billed yearly — 2 months free',
			features: [
				{ text: 'Unlimited websites', included: true },
				{ text: '1 TB storage', included: true },
				{ text: 'Dedicated manager', included: true },
				{ text: 'White-label reports', included: true },
			],
			buttonText: 'Contact sales',
		},
	],
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		showToggle,
		toggleStyle,
		monthlyLabel,
		yearlyLabel,
		defaultPeriod,
		badgeText,
		animation,
		currency,
		currencyPosition,
		monthlySuffix,
		yearlySuffix,
		equalHeight,
		hoverEffect,
		featureIcon,
		buttonStyle,
		buttonWidth,
		previewPeriod,
	} = attributes;

	const planCount = useSelect( ( select ) => select( blockEditorStore ).getBlockCount( clientId ), [ clientId ] );
	const { insertBlock } = useDispatch( blockEditorStore );

	const vars = getStyleVars( attributes, 'table' );
	if ( ! attributes.columns?.desktop ) {
		vars[ '--wpt-cols-d' ] = String( Math.max( 1, Math.min( 4, planCount || 3 ) ) );
	}
	if ( ! attributes.columns?.tablet ) {
		vars[ '--wpt-cols-t' ] = String( Math.max( 1, Math.min( 2, planCount || 2 ) ) );
	}

	const isYearly = showToggle && previewPeriod === 'yearly';
	const blockProps = useBlockProps( {
		className: [
			'wpt-table',
			`wpt-hover-${ hoverEffect }`,
			`wpt-btn-${ buttonStyle }`,
			`wpt-btn-width-${ buttonWidth }`,
			`wpt-ribbon-${ attributes.ribbonStyle || 'pill' }`,
			equalHeight ? 'is-equal-height' : '',
		].join( ' ' ),
		style: vars,
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wpt-plans' },
		{
			allowedBlocks: [ 'wowstudio/pricing-plan' ],
			template: TEMPLATE,
			orientation: 'horizontal',
			renderAppender: false,
		}
	);

	const setPreview = ( yearly ) => setAttributes( { previewPeriod: yearly ? 'yearly' : 'monthly' } );
	const addPlan = () => insertBlock( createBlock( 'wowstudio/pricing-plan', { name: __( 'New plan', 'wowstudio-pricing-table' ) } ), planCount, clientId );
	const badge = badgeText ? <span className="wpt-badge">{ badgeText }</span> : null;

	return (
		<>
			{ showToggle && (
				<BlockControls>
					<ToolbarGroup label={ __( 'Preview prices', 'wowstudio-pricing-table' ) }>
						<ToolbarButton isPressed={ ! isYearly } onClick={ () => setPreview( false ) }>
							{ monthlyLabel || __( 'Monthly', 'wowstudio-pricing-table' ) }
						</ToolbarButton>
						<ToolbarButton isPressed={ isYearly } onClick={ () => setPreview( true ) }>
							{ yearlyLabel || __( 'Yearly', 'wowstudio-pricing-table' ) }
						</ToolbarButton>
					</ToolbarGroup>
				</BlockControls>
			) }

			<InspectorControls>
				<PanelBody title={ __( 'Layout', 'wowstudio-pricing-table' ) }>
					<ResponsiveRange
						label={ __( 'Columns', 'wowstudio-pricing-table' ) }
						value={ attributes.columns }
						min={ 1 }
						max={ 6 }
						fallback={ { desktop: Math.min( 4, planCount || 3 ), tablet: Math.min( 2, planCount || 2 ), mobile: 1 } }
						onChange={ ( v ) => setAttributes( { columns: v } ) }
					/>
					<ResponsiveUnit label={ __( 'Gap between plans', 'wowstudio-pricing-table' ) } value={ attributes.gap } units={ PX } onChange={ ( v ) => setAttributes( { gap: v } ) } />
					<ResponsiveAlign label={ __( 'Content alignment', 'wowstudio-pricing-table' ) } value={ attributes.contentAlign } onChange={ ( v ) => setAttributes( { contentAlign: v } ) } />
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Equal height plans', 'wowstudio-pricing-table' ) }
						help={ __( 'Stretches plans to the same height and lines up their buttons.', 'wowstudio-pricing-table' ) }
						checked={ equalHeight }
						onChange={ ( v ) => setAttributes( { equalHeight: v } ) }
					/>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Hover effect', 'wowstudio-pricing-table' ) }
						value={ hoverEffect }
						options={ [
							{ label: __( 'None', 'wowstudio-pricing-table' ), value: 'none' },
							{ label: __( 'Lift', 'wowstudio-pricing-table' ), value: 'lift' },
							{ label: __( 'Glow', 'wowstudio-pricing-table' ), value: 'glow' },
						] }
						onChange={ ( v ) => setAttributes( { hoverEffect: v } ) }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Billing toggle', 'wowstudio-pricing-table' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show monthly / yearly toggle', 'wowstudio-pricing-table' ) }
						checked={ showToggle }
						onChange={ ( v ) => setAttributes( { showToggle: v } ) }
					/>
					{ showToggle && (
						<>
							<ToggleGroupControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								isBlock
								label={ __( 'Toggle style', 'wowstudio-pricing-table' ) }
								value={ toggleStyle }
								onChange={ ( v ) => setAttributes( { toggleStyle: v } ) }
							>
								<ToggleGroupControlOption value="switch" label={ __( 'Switch', 'wowstudio-pricing-table' ) } />
								<ToggleGroupControlOption value="segmented" label={ __( 'Buttons', 'wowstudio-pricing-table' ) } />
							</ToggleGroupControl>
							<div className="wpt-two-col">
								<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Monthly label', 'wowstudio-pricing-table' ) } value={ monthlyLabel } onChange={ ( v ) => setAttributes( { monthlyLabel: v } ) } />
								<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Yearly label', 'wowstudio-pricing-table' ) } value={ yearlyLabel } onChange={ ( v ) => setAttributes( { yearlyLabel: v } ) } />
							</div>
							<TextControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Badge', 'wowstudio-pricing-table' ) }
								help={ __( 'Shown next to the yearly option. Leave empty to hide.', 'wowstudio-pricing-table' ) }
								value={ badgeText }
								onChange={ ( v ) => setAttributes( { badgeText: v } ) }
							/>
							<ToggleGroupControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								isBlock
								label={ __( 'Selected by default', 'wowstudio-pricing-table' ) }
								value={ defaultPeriod }
								onChange={ ( v ) => setAttributes( { defaultPeriod: v, previewPeriod: v } ) }
							>
								<ToggleGroupControlOption value="monthly" label={ monthlyLabel || __( 'Monthly', 'wowstudio-pricing-table' ) } />
								<ToggleGroupControlOption value="yearly" label={ yearlyLabel || __( 'Yearly', 'wowstudio-pricing-table' ) } />
							</ToggleGroupControl>
							<SelectControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Price animation', 'wowstudio-pricing-table' ) }
								value={ animation }
								options={ [
									{ label: __( 'Rolling digits', 'wowstudio-pricing-table' ), value: 'roll' },
									{ label: __( 'Fade', 'wowstudio-pricing-table' ), value: 'fade' },
									{ label: __( 'None', 'wowstudio-pricing-table' ), value: 'none' },
								] }
								help={ __( 'Animations are skipped for visitors who prefer reduced motion.', 'wowstudio-pricing-table' ) }
								onChange={ ( v ) => setAttributes( { animation: v } ) }
							/>
							<ResponsiveAlign label={ __( 'Toggle alignment', 'wowstudio-pricing-table' ) } value={ attributes.toggleAlign } onChange={ ( v ) => setAttributes( { toggleAlign: v } ) } />
							<ResponsiveUnit label={ __( 'Space below toggle', 'wowstudio-pricing-table' ) } value={ attributes.toggleSpacing } units={ PX } onChange={ ( v ) => setAttributes( { toggleSpacing: v } ) } />
						</>
					) }
				</PanelBody>

				<PanelBody title={ __( 'Price format', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<div className="wpt-two-col">
						<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Currency', 'wowstudio-pricing-table' ) } value={ currency } onChange={ ( v ) => setAttributes( { currency: v } ) } />
						<SelectControl
							__nextHasNoMarginBottom
							__next40pxDefaultSize
							label={ __( 'Position', 'wowstudio-pricing-table' ) }
							value={ currencyPosition }
							options={ [
								{ label: __( 'Before', 'wowstudio-pricing-table' ), value: 'before' },
								{ label: __( 'After', 'wowstudio-pricing-table' ), value: 'after' },
							] }
							onChange={ ( v ) => setAttributes( { currencyPosition: v } ) }
						/>
					</div>
					<div className="wpt-two-col">
						<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Monthly suffix', 'wowstudio-pricing-table' ) } value={ monthlySuffix } onChange={ ( v ) => setAttributes( { monthlySuffix: v } ) } />
						<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Yearly suffix', 'wowstudio-pricing-table' ) } value={ yearlySuffix } onChange={ ( v ) => setAttributes( { yearlySuffix: v } ) } />
					</div>
				</PanelBody>

				<PanelBody title={ __( 'Features & buttons', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Feature icon', 'wowstudio-pricing-table' ) }
						value={ featureIcon }
						options={ [
							{ label: __( 'Check', 'wowstudio-pricing-table' ), value: 'check' },
							{ label: __( 'Check in circle', 'wowstudio-pricing-table' ), value: 'check-circle' },
							{ label: __( 'Arrow', 'wowstudio-pricing-table' ), value: 'arrow' },
							{ label: __( 'Dot', 'wowstudio-pricing-table' ), value: 'dot' },
						] }
						onChange={ ( v ) => setAttributes( { featureIcon: v } ) }
					/>
					<ToggleGroupControl __nextHasNoMarginBottom __next40pxDefaultSize isBlock label={ __( 'Button style', 'wowstudio-pricing-table' ) } value={ buttonStyle } onChange={ ( v ) => setAttributes( { buttonStyle: v } ) }>
						<ToggleGroupControlOption value="solid" label={ __( 'Solid', 'wowstudio-pricing-table' ) } />
						<ToggleGroupControlOption value="outline" label={ __( 'Outline', 'wowstudio-pricing-table' ) } />
					</ToggleGroupControl>
					<ToggleGroupControl __nextHasNoMarginBottom __next40pxDefaultSize isBlock label={ __( 'Button width', 'wowstudio-pricing-table' ) } value={ buttonWidth } onChange={ ( v ) => setAttributes( { buttonWidth: v } ) }>
						<ToggleGroupControlOption value="full" label={ __( 'Full', 'wowstudio-pricing-table' ) } />
						<ToggleGroupControlOption value="auto" label={ __( 'Auto', 'wowstudio-pricing-table' ) } />
					</ToggleGroupControl>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				{ showToggle && (
					<PanelBody title={ __( 'Toggle', 'wowstudio-pricing-table' ) } initialOpen={ false }>
						<TypographyControl label={ __( 'Labels', 'wowstudio-pricing-table' ) } value={ attributes.toggleTypo } onChange={ ( v ) => setAttributes( { toggleTypo: v } ) } />
						<ColorGroup
							attributes={ attributes }
							setAttributes={ setAttributes }
							items={ [
								[ 'toggleColor', __( 'Label', 'wowstudio-pricing-table' ) ],
								[ 'toggleActiveColor', __( 'Active label', 'wowstudio-pricing-table' ) ],
								[ 'trackColor', __( 'Switch track', 'wowstudio-pricing-table' ) ],
								[ 'trackActiveColor', __( 'Switch track (on)', 'wowstudio-pricing-table' ) ],
								[ 'thumbColor', __( 'Switch knob / active button', 'wowstudio-pricing-table' ) ],
								[ 'segmentBg', __( 'Buttons background', 'wowstudio-pricing-table' ) ],
							] }
						/>
						<TypographyControl label={ __( 'Badge', 'wowstudio-pricing-table' ) } value={ attributes.badgeTypo } onChange={ ( v ) => setAttributes( { badgeTypo: v } ) } />
						<ColorGroup
							attributes={ attributes }
							setAttributes={ setAttributes }
							items={ [
								[ 'badgeBg', __( 'Badge background', 'wowstudio-pricing-table' ) ],
								[ 'badgeColor', __( 'Badge text', 'wowstudio-pricing-table' ) ],
							] }
						/>
					</PanelBody>
				) }

				<PanelBody title={ __( 'Plan cards', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'cardBg', __( 'Background', 'wowstudio-pricing-table' ) ],
							[ 'cardBorderColor', __( 'Border', 'wowstudio-pricing-table' ) ],
						] }
					/>
					<div className="wpt-two-col">
						<UnitControl __next40pxDefaultSize label={ __( 'Border width', 'wowstudio-pricing-table' ) } value={ attributes.cardBorderWidth } units={ [ { value: 'px', label: 'px' } ] } onChange={ ( v ) => setAttributes( { cardBorderWidth: v || '' } ) } />
						<UnitControl __next40pxDefaultSize label={ __( 'Corner radius', 'wowstudio-pricing-table' ) } value={ attributes.cardRadius } units={ PX } onChange={ ( v ) => setAttributes( { cardRadius: v || '' } ) } />
					</div>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Shadow', 'wowstudio-pricing-table' ) }
						value={ attributes.cardShadow || 'soft' }
						options={ [
							{ label: __( 'None', 'wowstudio-pricing-table' ), value: 'none' },
							{ label: __( 'Soft', 'wowstudio-pricing-table' ), value: 'soft' },
							{ label: __( 'Medium', 'wowstudio-pricing-table' ), value: 'medium' },
							{ label: __( 'Strong', 'wowstudio-pricing-table' ), value: 'strong' },
						] }
						onChange={ ( v ) => setAttributes( { cardShadow: v } ) }
					/>
					<ResponsiveBox label={ __( 'Padding', 'wowstudio-pricing-table' ) } value={ attributes.cardPadding } onChange={ ( v ) => setAttributes( { cardPadding: v } ) } />
				</PanelBody>

				<PanelBody title={ __( 'Plan name & description', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<TypographyControl label={ __( 'Name', 'wowstudio-pricing-table' ) } value={ attributes.nameTypo } onChange={ ( v ) => setAttributes( { nameTypo: v } ) } />
					<TypographyControl label={ __( 'Description', 'wowstudio-pricing-table' ) } value={ attributes.descTypo } onChange={ ( v ) => setAttributes( { descTypo: v } ) } />
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'nameColor', __( 'Name', 'wowstudio-pricing-table' ) ],
							[ 'descColor', __( 'Description', 'wowstudio-pricing-table' ) ],
						] }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Price', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<TypographyControl label={ __( 'Amount', 'wowstudio-pricing-table' ) } value={ attributes.priceTypo } onChange={ ( v ) => setAttributes( { priceTypo: v } ) } />
					<TypographyControl label={ __( 'Period (/month)', 'wowstudio-pricing-table' ) } value={ attributes.periodTypo } onChange={ ( v ) => setAttributes( { periodTypo: v } ) } />
					<TypographyControl label={ __( 'Note', 'wowstudio-pricing-table' ) } value={ attributes.noteTypo } onChange={ ( v ) => setAttributes( { noteTypo: v } ) } />
					<UnitControl
						__next40pxDefaultSize
						label={ __( 'Currency size', 'wowstudio-pricing-table' ) }
						help={ __( 'Relative to the amount, e.g. 0.5em.', 'wowstudio-pricing-table' ) }
						value={ attributes.currencySize }
						units={ [ { value: 'em', label: 'em' }, { value: 'px', label: 'px' } ] }
						onChange={ ( v ) => setAttributes( { currencySize: v || '' } ) }
					/>
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'priceColor', __( 'Amount', 'wowstudio-pricing-table' ) ],
							[ 'currencyColor', __( 'Currency', 'wowstudio-pricing-table' ) ],
							[ 'periodColor', __( 'Period', 'wowstudio-pricing-table' ) ],
							[ 'noteColor', __( 'Note', 'wowstudio-pricing-table' ) ],
						] }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Features', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<TypographyControl label={ __( 'Feature text', 'wowstudio-pricing-table' ) } value={ attributes.featureTypo } onChange={ ( v ) => setAttributes( { featureTypo: v } ) } />
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'featureColor', __( 'Text', 'wowstudio-pricing-table' ) ],
							[ 'iconColor', __( 'Icon', 'wowstudio-pricing-table' ) ],
							[ 'excludedColor', __( 'Not included', 'wowstudio-pricing-table' ) ],
						] }
					/>
					<ResponsiveUnit label={ __( 'Space between items', 'wowstudio-pricing-table' ) } value={ attributes.featureGap } units={ PX } onChange={ ( v ) => setAttributes( { featureGap: v } ) } />
				</PanelBody>

				<PanelBody title={ __( 'Button', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<TypographyControl label={ __( 'Button text', 'wowstudio-pricing-table' ) } value={ attributes.buttonTypo } onChange={ ( v ) => setAttributes( { buttonTypo: v } ) } />
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'buttonBg', __( 'Background', 'wowstudio-pricing-table' ) ],
							[ 'buttonColor', __( 'Text', 'wowstudio-pricing-table' ) ],
							[ 'buttonHoverBg', __( 'Hover background', 'wowstudio-pricing-table' ) ],
							[ 'buttonHoverColor', __( 'Hover text', 'wowstudio-pricing-table' ) ],
							[ 'buttonBorderColor', __( 'Border', 'wowstudio-pricing-table' ) ],
						] }
					/>
					<UnitControl __next40pxDefaultSize label={ __( 'Corner radius', 'wowstudio-pricing-table' ) } value={ attributes.buttonRadius } units={ PX } onChange={ ( v ) => setAttributes( { buttonRadius: v || '' } ) } />
					<ResponsiveBox label={ __( 'Padding', 'wowstudio-pricing-table' ) } value={ attributes.buttonPadding } onChange={ ( v ) => setAttributes( { buttonPadding: v } ) } />
				</PanelBody>

				<PanelBody title={ __( 'Featured plan', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<p className="wpt-help">{ __( 'Applies to every plan marked “Featured”. A plan can still override these in its own Styles tab.', 'wowstudio-pricing-table' ) }</p>

					<h3 className="wpt-subhead">{ __( 'Card', 'wowstudio-pricing-table' ) }</h3>
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'featuredBg', __( 'Background', 'wowstudio-pricing-table' ) ],
							[ 'featuredBorderColor', __( 'Border', 'wowstudio-pricing-table' ) ],
						] }
					/>
					<div className="wpt-two-col">
						<UnitControl __next40pxDefaultSize label={ __( 'Border width', 'wowstudio-pricing-table' ) } value={ attributes.featuredBorderWidth } units={ [ { value: 'px', label: 'px' } ] } onChange={ ( v ) => setAttributes( { featuredBorderWidth: v || '' } ) } />
						<UnitControl __next40pxDefaultSize label={ __( 'Corner radius', 'wowstudio-pricing-table' ) } value={ attributes.featuredRadius } units={ PX } onChange={ ( v ) => setAttributes( { featuredRadius: v || '' } ) } />
					</div>
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Shadow', 'wowstudio-pricing-table' ) }
						value={ attributes.featuredShadow }
						options={ SHADOW_OPTIONS }
						onChange={ ( v ) => setAttributes( { featuredShadow: v } ) }
					/>
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Scale on desktop', 'wowstudio-pricing-table' ) }
						help={ __( 'Makes the featured plan stand out. Tablet and mobile stay at 100%.', 'wowstudio-pricing-table' ) }
						value={ attributes.featuredScale ? Number( attributes.featuredScale ) : 1.03 }
						min={ 1 }
						max={ 1.1 }
						step={ 0.01 }
						onChange={ ( v ) => setAttributes( { featuredScale: v === undefined ? '' : String( v ) } ) }
						allowReset
					/>

					<h3 className="wpt-subhead">{ __( 'Text & icons', 'wowstudio-pricing-table' ) }</h3>
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'featuredHeadingColor', __( 'Name & price', 'wowstudio-pricing-table' ) ],
							[ 'featuredTextColor', __( 'Text', 'wowstudio-pricing-table' ) ],
							[ 'featuredIconColor', __( 'Feature icon', 'wowstudio-pricing-table' ) ],
							[ 'featuredExcludedColor', __( 'Not included', 'wowstudio-pricing-table' ) ],
						] }
					/>

					<h3 className="wpt-subhead">{ __( 'Button', 'wowstudio-pricing-table' ) }</h3>
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'featuredButtonBg', __( 'Background', 'wowstudio-pricing-table' ) ],
							[ 'featuredButtonColor', __( 'Text', 'wowstudio-pricing-table' ) ],
							[ 'featuredButtonHoverBg', __( 'Hover background', 'wowstudio-pricing-table' ) ],
							[ 'featuredButtonHoverColor', __( 'Hover text', 'wowstudio-pricing-table' ) ],
						] }
					/>

					<h3 className="wpt-subhead">{ __( 'Ribbon', 'wowstudio-pricing-table' ) }</h3>
					<ToggleGroupControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						isBlock
						label={ __( 'Ribbon style', 'wowstudio-pricing-table' ) }
						value={ attributes.ribbonStyle || 'pill' }
						onChange={ ( v ) => setAttributes( { ribbonStyle: v } ) }
					>
						<ToggleGroupControlOption value="pill" label={ __( 'Pill', 'wowstudio-pricing-table' ) } />
						<ToggleGroupControlOption value="corner" label={ __( 'Corner', 'wowstudio-pricing-table' ) } />
						<ToggleGroupControlOption value="bar" label={ __( 'Top bar', 'wowstudio-pricing-table' ) } />
					</ToggleGroupControl>
					<TypographyControl label={ __( 'Ribbon text', 'wowstudio-pricing-table' ) } value={ attributes.ribbonTypo } onChange={ ( v ) => setAttributes( { ribbonTypo: v } ) } />
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'ribbonBg', __( 'Ribbon background', 'wowstudio-pricing-table' ) ],
							[ 'ribbonColor', __( 'Ribbon text', 'wowstudio-pricing-table' ) ],
						] }
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ showToggle && (
					<div className="wpt-toggle-wrap">
						{ toggleStyle === 'segmented' ? (
							<div className="wpt-segmented" role="group">
								<button type="button" className="wpt-segment" aria-pressed={ ! isYearly } onClick={ () => setPreview( false ) }>
									{ monthlyLabel }
								</button>
								<button type="button" className="wpt-segment" aria-pressed={ isYearly } onClick={ () => setPreview( true ) }>
									{ yearlyLabel }
									{ badge }
								</button>
							</div>
						) : (
							<div className="wpt-toggle">
								<span className={ `wpt-toggle__label${ ! isYearly ? ' is-active' : '' }` } onClick={ () => setPreview( false ) } aria-hidden="true">
									{ monthlyLabel }
								</span>
								<button type="button" className="wpt-switch" role="switch" aria-checked={ isYearly } aria-label={ yearlyLabel } onClick={ () => setPreview( ! isYearly ) }>
									<span className="wpt-switch__thumb" />
								</button>
								<span className={ `wpt-toggle__label${ isYearly ? ' is-active' : '' }` } onClick={ () => setPreview( true ) } aria-hidden="true">
									{ yearlyLabel }
								</span>
								{ badge }
							</div>
						) }
					</div>
				) }
				<div { ...innerBlocksProps } />
				<div className="wpt-editor-add">
					<Button variant="secondary" icon={ plus } onClick={ addPlan }>
						{ __( 'Add plan', 'wowstudio-pricing-table' ) }
					</Button>
				</div>
			</div>
		</>
	);
}
