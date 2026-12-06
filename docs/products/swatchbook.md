# No. 085 Swatchbook

> Try a shade on before you buy it.

| | |
|---|---|
| Industry | Beauty & personal care |
| AI | AI-enhanced: Shade matching from selected tone (simulated) |
| Shell / composition | mobile-frame / product-shot |
| Type style / radius / density | tight-headlines / md / comfortable |
| Palette | primary `#B0455E`, secondary `#3D5A80`, background `#F7F5F5`, text `#281A1D` (light) |
| Brand mark | wordmark: "swatchbook" |
| Demo user | Imani Brooks, Shopper (one-click) |
| Personas | Shopper |
| Build status | planned |

## The problem
Shoppers buying make-up online guess shades from a swatch photo and return a third of foundation orders.

## How we solve it
Pick a skin tone on an illustrated model, try shades on, and get a matched foundation shade before adding to the bag.

## Outcome signals (illustrative demo figures)
- **−41%**: Foundation returns
- **7.2**: Shades tried per visit
- **+23%**: Add-to-bag rate

## Hero workflow
Pick your skin tone, get a matched foundation shade, try a lipstick, save the look and add the shades to the bag.

## Demo tour
1. Choose your skin tone (`#/match`)
2. Apply the matched foundation (`#/tryon`)
3. Try Rosewood lipstick and save the look (`#/tryon`)
4. Add the shades to your bag (`#/bag`)

## Views
| Key | Label | Module | Purpose |
|---|---|---|---|
| `tryon` | Try on | custom | Illustrated face with shades applied. |
| `match` | Shade match | custom | Foundation matching by tone. |
| `looks` | Looks | records-workspace | Saved looks. |
| `bag` | Bag | catalogue | Shades and products. |

## Features
- **Try-on**: Lipstick, blush and foundation on a drawn face.
- **Shade match**: Nearest foundation shades for your tone.
- **Compare**: Two looks side by side.
- **Bag**: Add matched shades (simulated).

## Built for
Beauty brands, Beauty retailers, Pharmacies

<!-- notes -->
