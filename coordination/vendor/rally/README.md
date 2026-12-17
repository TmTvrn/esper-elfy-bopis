# The Wonder Wheel · Stamp Rally

[Start the 14-stop rally](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/rally/) · [Jump into the 3D route](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=pitlane&rally=1) · [Card sources](credits.tsv)

In a private checkout with LFS and game dependencies installed, run `node art-source/shelf-atlas/display-lab/tools/serve.mjs 5199` from the repository root. The display lab menu and pause screen both link to the rally. Its separate 2D edition works without WebGL.

Pick a picture to answer a clue. Try the magnifier for small details. The number keys choose cards and the left and right arrows move between stops. Visit **My stamps** to jump to a missing clue or print a souvenir sheet. Only the completed stop IDs are saved in browser storage. Where the browser blocks storage, progress lasts for the page session.

Use **Visit in 3D** on a card and choose **Explore store**. Press **G** to follow the same trail, or **Shift G** to backtrack. The pause menu’s rally link returns to the current clue. Explore actions such as **E** work in the aisle. Using other navigation shortcuts takes you off the trail. Solving the picture clue earns the stamp. The 3D walk is optional.

## Add or change a stop

Edit [stops.json](stops.json). Keep the key identical to an entry in the floor’s visit rooms or tour. Each stop has three distinct queue job IDs. The correct picture uses a zero-based index. The card exporter takes the last delivered treatment for each job, including the repainted Scrap Snap carton. It never copies customer photos, design drafts or prompts to the visitor edition.

After refreshing the production queue, use Node and ImageMagick from the repository root. The optional HTML destination also creates a standalone version with the forty-two reduced WebPs embedded. That edition omits links into the private 3D floor.

```sh
node coordination/vendor/rally/build.mjs /tmp/Wonder-Wheel.html
```

Keep [credits.tsv](credits.tsv), the generated `floor/rally-route.js` and the [cards and page](../../../art-source/shelf-atlas/display-lab/rally/) together. Physical shelf placements are tracked separately in the [queue](../queue/README.md).

## Print a tour of the real floor

[The Wonder Wheel](new-arrivals.pdf) has seven US Letter pages. The visit links assume the lab is running on 127.0.0.1 at port 5199. All fifteen views print offline. The sheet in the stamp book is a different souvenir that shows the answers to the picture hunt.

Run `node coordination/vendor/rally/tour.cjs /tmp/new-arrivals.pdf` with ImageMagick, Node Playwright, Chromium, Open Sans and URW Bookman available. Set `CHROMIUM_PATH` to use a system Chromium binary.
