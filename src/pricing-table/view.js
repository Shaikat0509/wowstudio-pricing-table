/**
 * Front-end interactivity for the pricing table (WordPress Interactivity API).
 * One context per table holds the billing period; every plan inside reads it.
 */
import { store, getContext, getElement } from '@wordpress/interactivity';

const reduceMotion = () =>
	typeof window !== 'undefined' && window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

const isDigit = ( c ) => c >= '0' && c <= '9';

function setPeriod( ctx, yearly ) {
	if ( ctx.isYearly === yearly ) {
		return;
	}
	ctx.isYearly = yearly;
	ctx.announcement = yearly ? ctx.announceYearly : ctx.announceMonthly;
}

/**
 * Build odometer reels for an amount. Each character position gets a reel;
 * digit positions hold 0–9 plus an empty slot, other positions hold the two characters they switch between.
 */
function buildReels( el ) {
	const monthly = el.dataset.monthly || '';
	const yearly = el.dataset.yearly || monthly;
	const len = Math.max( monthly.length, yearly.length );
	const m = monthly.padStart( len, ' ' );
	const y = yearly.padStart( len, ' ' );

	// Measure the font's real (tabular) digit width, in em, so reels hug the glyphs.
	el.textContent = '0';
	const fontSize = parseFloat( getComputedStyle( el ).fontSize ) || 1;
	const digitW = el.getBoundingClientRect().width / fontSize;
	if ( digitW > 0 ) {
		el.style.setProperty( '--wpt-digit-w', `${ digitW.toFixed( 3 ) }em` );
	}

	el.textContent = '';
	el.classList.add( 'has-reels' );
	const reels = [];
	for ( let i = 0; i < len; i++ ) {
		const a = m[ i ];
		const b = y[ i ];
		const reel = document.createElement( 'span' );
		reel.className = 'wpt-reel';
		const strip = document.createElement( 'span' );
		strip.className = 'wpt-reel__strip';
		let items;
		const numeric = ( isDigit( a ) || a === ' ' ) && ( isDigit( b ) || b === ' ' );
		if ( numeric ) {
			items = [ '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', ' ' ];
			reel.classList.add( 'is-digit' );
		} else {
			items = a === b ? [ a ] : [ a, b ];
		}
		items.forEach( ( ch ) => {
			const s = document.createElement( 'span' );
			s.className = 'wpt-reel__item';
			s.textContent = ch === ' ' ? ' ' : ch;
			strip.appendChild( s );
		} );
		reel.style.setProperty( '--wpt-reel-delay', `${ ( len - 1 - i ) * 45 }ms` );
		reel.appendChild( strip );
		el.appendChild( reel );
		reels.push( { reel, strip, items, a, b } );
	}
	el._wptReels = reels;
}

function positionReels( el, yearly ) {
	( el._wptReels || [] ).forEach( ( { reel, strip, items, a, b } ) => {
		const ch = yearly ? b : a;
		const index = Math.max( 0, items.indexOf( ch ) );
		strip.style.transform = `translateY(-${ index }em)`;
		reel.classList.toggle( 'is-empty', ch === ' ' );
	} );
}

store( 'wowstudio/pricing', {
	actions: {
		toggle() {
			const ctx = getContext();
			setPeriod( ctx, ! ctx.isYearly );
		},
		setMonthly() {
			setPeriod( getContext(), false );
		},
		setYearly() {
			setPeriod( getContext(), true );
		},
	},
	callbacks: {
		initAmount() {
			const ctx = getContext();
			const { ref } = getElement();
			if ( ! ref || ctx.animation !== 'roll' || reduceMotion() ) {
				return;
			}
			buildReels( ref );
			ref.classList.add( 'no-transition' );
			positionReels( ref, ctx.isYearly );
			// Re-enable transitions after the first paint so the initial value doesn't animate.
			window.requestAnimationFrame( () => window.requestAnimationFrame( () => ref.classList.remove( 'no-transition' ) ) );
		},
		updateAmount() {
			const ctx = getContext();
			const yearly = ctx.isYearly; // read first so the watcher subscribes to it.
			const { ref } = getElement();
			if ( ! ref ) {
				return;
			}
			const next = yearly ? ref.dataset.yearly || ref.dataset.monthly : ref.dataset.monthly;
			if ( ref._wptReels ) {
				positionReels( ref, yearly );
				return;
			}
			if ( ref.textContent === next ) {
				return;
			}
			if ( ctx.animation === 'fade' && ! reduceMotion() ) {
				ref.classList.add( 'is-swapping' );
				window.clearTimeout( ref._wptTimer );
				ref._wptTimer = window.setTimeout( () => {
					ref.textContent = next;
					ref.classList.remove( 'is-swapping' );
				}, 160 );
			} else {
				ref.textContent = next;
			}
		},
	},
} );
