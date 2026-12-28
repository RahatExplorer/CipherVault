Three.js 0.188.0 (MIT), pinned. Whole library, minified, nothing added.

Rebuild: `npm i three@0.188.0 esbuild`, then
`echo "export * from 'three';" > e.js && npx esbuild e.js --bundle --format=esm --minify --legal-comments=inline --outfile=three-0.188.0.min.js`

SHA-256: 2f3e4881dc0148d223b30e67c15df3928708da4b6614bcbad761014de86d4211
