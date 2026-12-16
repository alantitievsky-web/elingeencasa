import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

const FONTS: [string, string, string][] = [
	['Anton', 'anton-latin-400-normal.woff2', '400'],
	['Montserrat', 'montserrat-latin-800-normal.woff2', '800'],
	['Montserrat', 'montserrat-latin-900-normal.woff2', '900'],
	['Inter', 'inter-latin-600-normal.woff2', '600'],
	['Inter', 'inter-latin-800-normal.woff2', '800'],
];

let loaded: Promise<void> | null = null;
const loadAll = () => {
	if (!loaded) {
		loaded = Promise.all(
			FONTS.map(async ([family, file, weight]) => {
				const f = new FontFace(family, `url(${staticFile('fonts/' + file)}) format('woff2')`, {weight});
				await f.load();
				document.fonts.add(f);
			}),
		).then(() => undefined);
	}
	return loaded;
};

export const FontGate: React.FC<{children: React.ReactNode}> = ({children}) => {
	const [handle] = useState(() => delayRender('fonts'));
	const [ok, setOk] = useState(false);
	useEffect(() => {
		loadAll().then(() => {
			setOk(true);
			continueRender(handle);
		});
	}, [handle]);
	return ok ? <>{children}</> : null;
};
