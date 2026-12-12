import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import './style.scss';
import './editor.scss';
import metadata from './block.json';
import Edit from './edit';

const icon = (
	<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
		<rect x="2" y="5" width="6" height="14" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
		<rect x="9" y="3" width="6" height="18" rx="1.5" fill="currentColor" />
		<rect x="16" y="5" width="6" height="14" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
	</svg>
);

registerBlockType( metadata.name, {
	icon,
	edit: Edit,
	save: () => <InnerBlocks.Content />,
} );
