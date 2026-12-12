/**
 * Turns block attributes into CSS custom properties, using includes/style-map.json.
 * The PHP twin (includes/style-vars.php) produces exactly the same variables for the front end.
 */
import styleMap from '../../includes/style-map.json';

export const DEVICES = [ 'desktop', 'tablet', 'mobile' ];
const SUFFIX = { desktop: 'd', tablet: 't', mobile: 'm' };

const clean = ( value ) =>
	value === undefined || value === null
		? ''
		: String( value ).replace( /[;{}<>\\]/g, '' ).trim();

const toArray = ( v ) => ( Array.isArray( v ) ? v : [ v ] );

const boxToString = ( box ) => {
	if ( ! box || typeof box !== 'object' ) {
		return '';
	}
	const sides = [ 'top', 'right', 'bottom', 'left' ].map( ( s ) => clean( box[ s ] ) );
	if ( sides.every( ( s ) => s === '' ) ) {
		return '';
	}
	return sides.map( ( s ) => s || '0' ).join( ' ' );
};

export function getStyleVars( attributes, group ) {
	const vars = {};
	const set = ( name, value ) => {
		const v = clean( value );
		if ( v !== '' ) {
			vars[ `--wpt-${ name }` ] = v;
		}
	};

	styleMap[ group ].forEach( ( entry ) => {
		const value = attributes[ entry.attr ];
		if ( value === undefined || value === null || value === '' ) {
			return;
		}
		switch ( entry.type ) {
			case 'color':
			case 'value':
				toArray( entry.vars ).forEach( ( name ) => set( name, value ) );
				break;
			case 'responsive':
				DEVICES.forEach( ( d ) => set( `${ entry.vars }-${ SUFFIX[ d ] }`, value?.[ d ] ) );
				break;
			case 'box':
				DEVICES.forEach( ( d ) => set( `${ entry.vars }-${ SUFFIX[ d ] }`, boxToString( value?.[ d ] ) ) );
				break;
			case 'select':
				Object.entries( entry.vars ).forEach( ( [ name, map ] ) => set( name, map[ value ] ) );
				break;
			case 'responsiveSelect':
				Object.entries( entry.vars ).forEach( ( [ name, map ] ) =>
					DEVICES.forEach( ( d ) => value?.[ d ] && set( `${ name }-${ SUFFIX[ d ] }`, map[ value[ d ] ] ) )
				);
				break;
			case 'typography': {
				const p = entry.vars;
				set( `${ p }-ff`, value.fontFamily );
				set( `${ p }-fw`, value.fontWeight );
				set( `${ p }-tt`, value.textTransform );
				set( `${ p }-fst`, value.fontStyle );
				[ [ 'fontSize', 'fs' ], [ 'lineHeight', 'lh' ], [ 'letterSpacing', 'ls' ] ].forEach( ( [ key, short ] ) =>
					DEVICES.forEach( ( d ) => set( `${ p }-${ short }-${ SUFFIX[ d ] }`, value?.[ key ]?.[ d ] ) )
				);
				break;
			}
		}
	} );
	return vars;
}
