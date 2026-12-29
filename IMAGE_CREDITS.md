# Image inventory
Original vector logo.svg drawn in SVG for this demo, also the favicon. The heart is an inline SVG path.
OpenAI image generation in this session produced a standalone living room hero.webp and four architectural moodboards. walnut.webp is a texture crop from the hero. The boards were split at quadrant boundaries and encoded locally as WebP.

|Board|Empty|Furnished|Light alternative|Dark alternative|
|---|---|---|---|---|
|Living|00.webp|01.webp|02.webp|03.webp|
|Bedroom|10.webp|11.webp|12.webp|13.webp|
|Kitchen|20.webp|21.webp|22.webp|23.webp|
|Office|30.webp|31.webp|32.webp|33.webp|

The first two panels of each board depict one imagined room before and after furnishing. Generated geometry may vary slightly. The three furnished panels per category recur across its 15 fictional briefs. They illustrate design directions and do not document actual work or exact specifications. No third-party photography or stock licenses. Generated output is subject to applicable OpenAI terms. Exclusivity and third-party rights have not been independently verified.
Documentation only — docs/home.png and docs/mobile.png are local Playwright captures of the demonstration in Chrome, using the imagery above.

## Release inventory review

The public image directory contains 18 WebPs and one SVG. The logo also serves as the tab icon. The homepage carousel uses hero.webp, 11.webp, 21.webp and 31.webp. The footer uses walnut.webp under a dark overlay. The four comparison controls use only the Empty and Furnished columns from their own row. The two PNG captures are documentation assets outside the runtime directory. Local metadata inspection found no EXIF, GPS or author fields in the raster files. The SVG contains drawing paths and no embedded external content.
