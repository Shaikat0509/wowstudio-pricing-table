import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	__experimentalLinkControl as LinkControl,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToggleControl,
	Button,
	ToolbarButton,
	ToolbarGroup,
	Popover,
	SelectControl,
	RangeControl,
	__experimentalUnitControl as UnitControl,
	__experimentalVStack as VStack,
} from '@wordpress/components';
import { useState } from '@wordpress/element';
import { link as linkIcon, plus, trash, chevronUp, chevronDown, starFilled, starEmpty, check, closeSmall } from '@wordpress/icons';

import { getStyleVars } from '../shared/style-vars';
import { ColorGroup, SHADOW_OPTIONS } from '../shared/controls';
import { FEATURE_ICONS, EXCLUDED_ICON } from '../shared/icons';

const FORMATS = [ 'core/bold', 'core/italic', 'core/link', 'core/strikethrough', 'core/text-color' ];

export default function Edit( { attributes, setAttributes, context, isSelected } ) {
	const {
		name,
		description,
		monthlyPrice,
		yearlyPrice,
		monthlyNote,
		yearlyNote,
		features,
		buttonText,
		buttonUrl,
		buttonNewTab,
		featured,
		ribbonText,
	} = attributes;

	const showToggle = context[ 'wowstudio/showToggle' ] !== false;
	const isYearly = showToggle && context[ 'wowstudio/previewPeriod' ] === 'yearly';
	const currency = context[ 'wowstudio/currency' ] ?? '$';
	const after = context[ 'wowstudio/currencyPosition' ] === 'after';
	const suffix = isYearly ? context[ 'wowstudio/yearlySuffix' ] ?? '/year' : context[ 'wowstudio/monthlySuffix' ] ?? '/month';
	const iconName = context[ 'wowstudio/featureIcon' ] || 'check';

	const [ linkOpen, setLinkOpen ] = useState( false );
	const [ linkAnchor, setLinkAnchor ] = useState( null );

	const blockProps = useBlockProps( {
		className: `wpt-plan${ featured ? ' is-featured' : '' }${ featured && ribbonText ? ' has-ribbon' : '' }`,
		style: getStyleVars( attributes, 'plan' ),
	} );

	const list = Array.isArray( features ) ? features : [];
	const updateFeature = ( i, patch ) => setAttributes( { features: list.map( ( f, j ) => ( j === i ? { ...f, ...patch } : f ) ) } );
	const removeFeature = ( i ) => setAttributes( { features: list.filter( ( _, j ) => j !== i ) } );
	const moveFeature = ( i, dir ) => {
		const j = i + dir;
		if ( j < 0 || j >= list.length ) {
			return;
		}
		const next = [ ...list ];
		[ next[ i ], next[ j ] ] = [ next[ j ], next[ i ] ];
		setAttributes( { features: next } );
	};
	const addFeature = () => setAttributes( { features: [ ...list, { text: __( 'New feature', 'wowstudio-pricing-table' ), included: true } ] } );

	const priceKey = isYearly ? 'yearlyPrice' : 'monthlyPrice';
	const noteKey = isYearly ? 'yearlyNote' : 'monthlyNote';
	const priceValue = isYearly ? yearlyPrice : monthlyPrice;
	const currencyEl = currency ? <span className="wpt-price__cur">{ currency }</span> : null;

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						icon={ featured ? starFilled : starEmpty }
						label={ featured ? __( 'Unmark as featured', 'wowstudio-pricing-table' ) : __( 'Mark as featured', 'wowstudio-pricing-table' ) }
						isPressed={ featured }
						onClick={ () => setAttributes( { featured: ! featured } ) }
					/>
					<ToolbarButton
						ref={ setLinkAnchor }
						icon={ linkIcon }
						label={ __( 'Button link', 'wowstudio-pricing-table' ) }
						isPressed={ linkOpen }
						onClick={ () => setLinkOpen( ! linkOpen ) }
					/>
				</ToolbarGroup>
			</BlockControls>
			{ linkOpen && (
				<Popover anchor={ linkAnchor } placement="bottom" onClose={ () => setLinkOpen( false ) } focusOnMount="firstElement">
					<LinkControl
						value={ { url: buttonUrl, opensInNewTab: buttonNewTab } }
						onChange={ ( v ) => setAttributes( { buttonUrl: v.url || '', buttonNewTab: !! v.opensInNewTab } ) }
						onRemove={ () => setAttributes( { buttonUrl: '', buttonNewTab: false } ) }
					/>
				</Popover>
			) }

			<InspectorControls>
				<PanelBody title={ __( 'Prices', 'wowstudio-pricing-table' ) }>
					<div className="wpt-two-col">
						<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Monthly price', 'wowstudio-pricing-table' ) } value={ monthlyPrice } onChange={ ( v ) => setAttributes( { monthlyPrice: v } ) } />
						{ showToggle && (
							<TextControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Yearly price', 'wowstudio-pricing-table' ) }
								value={ yearlyPrice }
								placeholder={ monthlyPrice }
								onChange={ ( v ) => setAttributes( { yearlyPrice: v } ) }
							/>
						) }
					</div>
					<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Monthly note', 'wowstudio-pricing-table' ) } value={ monthlyNote } placeholder={ __( 'e.g. Billed monthly', 'wowstudio-pricing-table' ) } onChange={ ( v ) => setAttributes( { monthlyNote: v } ) } />
					{ showToggle && (
						<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Yearly note', 'wowstudio-pricing-table' ) } value={ yearlyNote } placeholder={ __( 'e.g. 2 months free', 'wowstudio-pricing-table' ) } onChange={ ( v ) => setAttributes( { yearlyNote: v } ) } />
					) }
					<p className="wpt-help">{ __( 'Prices can be numbers (29, 1,299, 9.99) or words like “Free” or “Custom”.', 'wowstudio-pricing-table' ) }</p>
				</PanelBody>

				<PanelBody title={ __( 'Features', 'wowstudio-pricing-table' ) }>
					<VStack spacing={ 2 }>
						{ list.map( ( f, i ) => (
							<div className="wpt-feature-row" key={ i }>
								<Button
									size="small"
									icon={ f.included !== false ? check : closeSmall }
									label={ f.included !== false ? __( 'Included — click to mark as not included', 'wowstudio-pricing-table' ) : __( 'Not included — click to mark as included', 'wowstudio-pricing-table' ) }
									isPressed={ f.included !== false }
									onClick={ () => updateFeature( i, { included: f.included === false } ) }
								/>
								<TextControl __nextHasNoMarginBottom __next40pxDefaultSize hideLabelFromVision label={ sprintf( __( 'Feature %d', 'wowstudio-pricing-table' ), i + 1 ) } value={ f.text } onChange={ ( v ) => updateFeature( i, { text: v } ) } />
								<Button size="small" icon={ chevronUp } label={ __( 'Move up', 'wowstudio-pricing-table' ) } disabled={ i === 0 } onClick={ () => moveFeature( i, -1 ) } />
								<Button size="small" icon={ chevronDown } label={ __( 'Move down', 'wowstudio-pricing-table' ) } disabled={ i === list.length - 1 } onClick={ () => moveFeature( i, 1 ) } />
								<Button size="small" icon={ trash } label={ __( 'Remove feature', 'wowstudio-pricing-table' ) } isDestructive onClick={ () => removeFeature( i ) } />
							</div>
						) ) }
						<Button variant="secondary" icon={ plus } onClick={ addFeature }>
							{ __( 'Add feature', 'wowstudio-pricing-table' ) }
						</Button>
					</VStack>
				</PanelBody>

				<PanelBody title={ __( 'Button', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Text', 'wowstudio-pricing-table' ) } value={ buttonText } onChange={ ( v ) => setAttributes( { buttonText: v } ) } />
					<TextControl __nextHasNoMarginBottom __next40pxDefaultSize type="url" label={ __( 'Link', 'wowstudio-pricing-table' ) } value={ buttonUrl } onChange={ ( v ) => setAttributes( { buttonUrl: v } ) } />
					<ToggleControl __nextHasNoMarginBottom label={ __( 'Open in a new tab', 'wowstudio-pricing-table' ) } checked={ buttonNewTab } onChange={ ( v ) => setAttributes( { buttonNewTab: v } ) } />
				</PanelBody>

				<PanelBody title={ __( 'Highlight', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Featured plan', 'wowstudio-pricing-table' ) }
						help={ __( 'Uses the table’s “Featured plan” styles and shows a ribbon.', 'wowstudio-pricing-table' ) }
						checked={ featured }
						onChange={ ( v ) => setAttributes( { featured: v } ) }
					/>
					{ featured && (
						<TextControl __nextHasNoMarginBottom __next40pxDefaultSize label={ __( 'Ribbon text', 'wowstudio-pricing-table' ) } help={ __( 'Leave empty to hide the ribbon.', 'wowstudio-pricing-table' ) } value={ ribbonText } onChange={ ( v ) => setAttributes( { ribbonText: v } ) } />
					) }
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody title={ __( 'Colors', 'wowstudio-pricing-table' ) }>
					<p className="wpt-help">
						{ featured
							? __( 'Overrides the table’s Featured plan styles for this plan only.', 'wowstudio-pricing-table' )
							: __( 'Overrides the table’s styles for this plan only.', 'wowstudio-pricing-table' ) }
					</p>
					<h3 className="wpt-subhead">{ __( 'Card & text', 'wowstudio-pricing-table' ) }</h3>
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'bgColor', __( 'Background', 'wowstudio-pricing-table' ) ],
							[ 'borderColor', __( 'Border', 'wowstudio-pricing-table' ) ],
							[ 'headingColor', __( 'Name & price', 'wowstudio-pricing-table' ) ],
							[ 'textColor', __( 'Text', 'wowstudio-pricing-table' ) ],
							[ 'iconColor', __( 'Feature icon', 'wowstudio-pricing-table' ) ],
							[ 'excludedColor', __( 'Not included', 'wowstudio-pricing-table' ) ],
						] }
					/>
					<h3 className="wpt-subhead">{ __( 'Button', 'wowstudio-pricing-table' ) }</h3>
					<ColorGroup
						attributes={ attributes }
						setAttributes={ setAttributes }
						items={ [
							[ 'buttonBg', __( 'Background', 'wowstudio-pricing-table' ) ],
							[ 'buttonColor', __( 'Text', 'wowstudio-pricing-table' ) ],
							[ 'buttonHoverBg', __( 'Hover background', 'wowstudio-pricing-table' ) ],
							[ 'buttonHoverColor', __( 'Hover text', 'wowstudio-pricing-table' ) ],
						] }
					/>
				</PanelBody>

				<PanelBody title={ __( 'Card', 'wowstudio-pricing-table' ) } initialOpen={ false }>
					<UnitControl
						__next40pxDefaultSize
						label={ __( 'Border width', 'wowstudio-pricing-table' ) }
						value={ attributes.borderWidth }
						units={ [ { value: 'px', label: 'px' } ] }
						onChange={ ( v ) => setAttributes( { borderWidth: v || '' } ) }
					/>
					<div style={ { height: 12 } } />
					<SelectControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Shadow', 'wowstudio-pricing-table' ) }
						value={ attributes.cardShadow }
						options={ SHADOW_OPTIONS }
						onChange={ ( v ) => setAttributes( { cardShadow: v } ) }
					/>
					<div style={ { height: 12 } } />
					<RangeControl
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						label={ __( 'Scale on desktop', 'wowstudio-pricing-table' ) }
						help={ __( 'Leave empty to use the table setting.', 'wowstudio-pricing-table' ) }
						value={ attributes.scale ? Number( attributes.scale ) : undefined }
						initialPosition={ featured ? 1.03 : 1 }
						min={ 0.9 }
						max={ 1.1 }
						step={ 0.01 }
						onChange={ ( v ) => setAttributes( { scale: v === undefined ? '' : String( v ) } ) }
						allowReset
					/>
				</PanelBody>

				<PanelBody title={ __( 'Featured highlight', 'wowstudio-pricing-table' ) } initialOpen={ featured }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Feature this plan', 'wowstudio-pricing-table' ) }
						help={ __( 'Applies the table’s Featured plan styles. Ribbon style (pill, corner or top bar) is set on the Pricing Table.', 'wowstudio-pricing-table' ) }
						checked={ featured }
						onChange={ ( v ) => setAttributes( { featured: v } ) }
					/>
					{ featured && (
						<>
							<div style={ { height: 12 } } />
							<TextControl
								__nextHasNoMarginBottom
								__next40pxDefaultSize
								label={ __( 'Ribbon text', 'wowstudio-pricing-table' ) }
								help={ __( 'Leave empty to hide the ribbon.', 'wowstudio-pricing-table' ) }
								value={ ribbonText }
								onChange={ ( v ) => setAttributes( { ribbonText: v } ) }
							/>
							<div style={ { height: 12 } } />
							<ColorGroup
								attributes={ attributes }
								setAttributes={ setAttributes }
								items={ [
									[ 'ribbonBg', __( 'Ribbon background', 'wowstudio-pricing-table' ) ],
									[ 'ribbonColor', __( 'Ribbon text', 'wowstudio-pricing-table' ) ],
								] }
							/>
						</>
					) }
				</PanelBody>
			</InspectorControls>

			<article { ...blockProps }>
				{ featured && ribbonText && <span className="wpt-ribbon">{ ribbonText }</span> }

				<div className="wpt-plan__head">
					<RichText
						tagName="h3"
						className="wpt-plan__name"
						value={ name }
						allowedFormats={ FORMATS }
						placeholder={ __( 'Plan name', 'wowstudio-pricing-table' ) }
						onChange={ ( v ) => setAttributes( { name: v } ) }
					/>
					{ ( isSelected || description ) && (
						<RichText
							tagName="p"
							className="wpt-plan__desc"
							value={ description }
							allowedFormats={ FORMATS }
							placeholder={ __( 'Short description (optional)', 'wowstudio-pricing-table' ) }
							onChange={ ( v ) => setAttributes( { description: v } ) }
						/>
					) }
				</div>

				<div className="wpt-price">
					<div className="wpt-price__visual">
						{ ! after && currencyEl }
						<RichText
							tagName="span"
							className="wpt-price__amount"
							value={ priceValue }
							allowedFormats={ [] }
							withoutInteractiveFormatting
							placeholder={ isYearly ? monthlyPrice || '0' : '0' }
							aria-label={ isYearly ? __( 'Yearly price', 'wowstudio-pricing-table' ) : __( 'Monthly price', 'wowstudio-pricing-table' ) }
							onChange={ ( v ) => setAttributes( { [ priceKey ]: v } ) }
						/>
						{ after && currencyEl }
						<span className="wpt-price__period">{ suffix }</span>
					</div>
				</div>
				{ ( isSelected || attributes[ noteKey ] ) && (
					<RichText
						tagName="p"
						className="wpt-price__note"
						value={ attributes[ noteKey ] }
						allowedFormats={ FORMATS }
						placeholder={ isYearly ? __( 'Yearly note (optional)', 'wowstudio-pricing-table' ) : __( 'Monthly note (optional)', 'wowstudio-pricing-table' ) }
						onChange={ ( v ) => setAttributes( { [ noteKey ]: v } ) }
					/>
				) }

				<ul className="wpt-features">
					{ list.map( ( f, i ) => {
						const included = f.included !== false;
						return (
							<li className={ `wpt-feature ${ included ? 'is-included' : 'is-excluded' }` } key={ i }>
								<button
									type="button"
									className="wpt-feature__icon wpt-feature__icon--toggle"
									title={ included ? __( 'Included — click to change', 'wowstudio-pricing-table' ) : __( 'Not included — click to change', 'wowstudio-pricing-table' ) }
									onClick={ () => updateFeature( i, { included: ! included } ) }
									dangerouslySetInnerHTML={ { __html: included ? FEATURE_ICONS[ iconName ] || FEATURE_ICONS.check : EXCLUDED_ICON } }
								/>
								<RichText
									tagName="span"
									className="wpt-feature__text"
									value={ f.text }
									allowedFormats={ FORMATS }
									placeholder={ __( 'Feature', 'wowstudio-pricing-table' ) }
									onChange={ ( v ) => updateFeature( i, { text: v } ) }
								/>
								{ isSelected && (
									<Button className="wpt-feature__remove" size="small" icon={ closeSmall } label={ __( 'Remove feature', 'wowstudio-pricing-table' ) } onClick={ () => removeFeature( i ) } />
								) }
							</li>
						);
					} ) }
				</ul>
				{ isSelected && (
					<Button className="wpt-add-feature" variant="tertiary" icon={ plus } onClick={ addFeature }>
						{ __( 'Add feature', 'wowstudio-pricing-table' ) }
					</Button>
				) }

				<div className="wpt-plan__cta">
					<RichText
						tagName="span"
						className="wpt-btn"
						value={ buttonText }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
						placeholder={ __( 'Button text', 'wowstudio-pricing-table' ) }
						onChange={ ( v ) => setAttributes( { buttonText: v } ) }
					/>
				</div>
			</article>
		</>
	);
}
