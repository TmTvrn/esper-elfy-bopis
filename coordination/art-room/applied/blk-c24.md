# blk-c24 (C24, #47): one-product snack brands on the Pantry Row gondola

Base: origin/claude/c23-labels (2c38b3c4). No geometry changed: no sign was clearly redundant.

Stop 1, gondola from the lane (cartW-before, stdW-before): each shared-bay brand has pack art, a shelf-edge tag and a header. The only freestanding signs are the Zoomchews counter sign, its "Spiral sours" strip, the Void hood strip and the Thrum header plate. The category header is "Pantry Row · Snacks", which names no brand.
Stop 2, the end plinths (cartCurl, cartSpark, stdCurl): tested removing the Curlcrop plinth sign. The jar label spells CURLCROP but is 0.17 m wide and unreadable past about 2 m (cartCurlFar), so the plinth sign is the legible identifier. Reverted.

Sole identifiers, keep:
- Spark Twist: jar label has no lettering at all (cartSpark), plinth sign is the only name.
- Zoomchews: wrappers carry swirl art but no name, the counter sign is the only name.
- Curlcrop: plinth sign is the legible name at lane distance.
Not redundant: Thrum header (the c23 shelf tags cover product names, not the brand header), Void header logo (hero art, Products #83), Void flavour tags (name the unlettered sample tubs).
