# ShipFast Live Edit for WordPress

## 0.26.17 (19 Dec 2026)

- A booking's deposit and a gift card's amounts are set in the Shop tab, as a delivery price is (the store, step 2c).
  How customers pay has "Deposit to book" (an amount, or a part of the price such as 20%); a new Gift cards part lists
  each amount with Remove and "+ Add an amount", saved as the page's own Duplicate and Delete save them. A press on the
  deposit or on an amount on the page opens its part of the Shop tab, the radio laid over an amount included (Oxbow
  Hem). Ask AI changes the deposit with the shop's terms. Needs the website's `giftCards` and "Booking deposit".

## 0.26.16 (18 Dec 2026)

- A product added from the Shop tab with a bare price ("18000") showed "Shoppers see 18000" in its form, with no
  naira sign beside the price boxes, while its page showed ₦18,000. The form now writes such a price like one of the
  shop's own prices: "Shoppers see ₦18,000", and its sizes' prices the same (Car Wash Auto).

## 0.26.15 (18 Dec 2026)

- A dish's form moves it earlier or later in its course. A press anywhere on a dish (or any card sold by its card)
  opens its form, so its list's own Move was out of reach. The form now ends with where it sits ("Dish 2 of 3 · Fried
  Rice") and the list's own moves, drawn the way the cards are laid out (Move left and Move right in a row of dishes).
  Delete stays the form's; a new one comes from the Shop tab's Add.

## 0.26.14 (17 Dec 2026)

- A photo added or changed in a dish's or product's form shows on its card as soon as Save is pressed, with no Publish
  and no reload (owner: "while editing dish upload a photo needs publush to show and always asking for reloading").
  The host draws a card's photo from the product's record when it serves the page, so the page brought up to date in
  place kept the old one; the editor now draws it the same way (`saved-photos.js`): the card's first two pictures, each
  the saved photo in that place or the first, with no old srcset in front of it.
- The photo tools in the product form line up: the earlier, later and remove buttons are one row of equal buttons with
  drawn arrows and a cross of one size, and Replace sits under them at full width (owner: "the picture cancel button,
  right and left navigations all not well aligned, the padding are not unifkrm").

## 0.26.13 (16 Dec 2026)

- A shop's forms use its own words: in a food shop a dish's form says Dish, a package's Package and an extra's Extra,
  in the title, the Save and Delete buttons, the hints and the messages, and what a package holds is added with
  + Add a dish (owner: "package edit should say package edit"; "not product"; "same as extras"; "dish is the language
  here not product"). The word is the one the Shop tab already reads (`data-kit-shop-thing`); a shop that gives none
  keeps Product. The back link goes to the Shop tab there.
- Every box in a dish's or package's form has a line under it saying what it does: Name, Price, and each part of its
  card, from the template's `data-edit-hint` (new) or else where its words show (owner: "everty form field must be
  explained to let the owner understand what they do").
- A package's "What's in it" starts with one line ready to type in, so it is seen as a list of lines (owner: "where are
  the lines"; "a package is made of up lines that can be added to the package"). An empty line is never saved.
- A package added from the Shop tab with what is in it: where its card was not drawn yet, it is read again once, and if
  its photo and lines still could not be saved the message says so and where to add them, instead of losing them.
- The extras in a package's form say "with this package", and a group's shared note says "wherever Sides is offered".
## 0.26.12 (16 Dec 2026)

- Saving no longer stops after 40 changes a minute. Work in the shop drawer saves several things per product, so an
  owner adding a few products hit the limit and the editor waited up to a minute ("Still copying. Waiting N
  seconds…") before carrying on (owner: "SAVING AND FETCHING" "TO HELP PERFORMANCE BOOST"). The limit is now 240 a
  minute and 6,000 an hour per editor, and a host can set both with LIVE_EDIT_API_WRITE_PER_MINUTE and
  LIVE_EDIT_API_WRITE_PER_HOUR.

## 0.26.11 (16 Dec 2026)

- A product's Photos and Video are two tabs in one place, Photos first, one shown at a time (owner: "save space / tab").
  Where only one of them is offered, it shows alone with its heading.
- The Description box is laid out as Trix's: icon buttons in two groups (Bold, Italic, Link; Bulleted and Numbered
  list), each lit while the words under the cursor have that style, and Link opens a small box under the buttons with
  Link and Remove link, in place of the browser's prompt. Ctrl or Cmd with K opens it (owner: "use any light wight like
  trix or any lighter one"). It stays our own few lines, so nothing more is downloaded, and descriptions are saved as
  before.
- The "Name and price" heading is gone from the product form: Name and Price each carry their own label (owner: "Name
  and price heading is not really necessary" "when the bottom already have their own labels").

## 0.26.10 (16 Dec 2026)

- A category tile on the home page opens the menu in the editor (owner: "this happens when you go to the honmpage and
  clkc on group of categeries"). It took the browser's reading of the tile's link, which on the home page at .../edit
  is .../menu/, a page nothing answers; it now takes the editor's address for that link.
- + Add a package asks for a package (owner: "it says product name" "instead of package name"; "Packages needs a photos
  too"; "and items in the package"). Package name, Price, Short description, Photo and What's in it (one thing on each
  line), all saved on the new package's card as its own form saves them.
- A new package shows at once, also when every package was deleted before the page was opened (owner: "a new package
  disseappears too after creating it"): the design's card is kept out of sight in the emptied list to draw it from, and
  the other pages' categories are read again after a product is added.
- Each dish and package listed in a Shop tab section has Edit and Delete (owner: "there must be a way to edit packae";
  "right now it has no delete or edit"). Edit opens its form, with its photos and what is in it.
- "A line about it (optional)" is now "Short description (optional)", with "A sentence customers see under its name"
  (owner: "what do you mean? make ut dead simple to understand").

## 0.26.9 (16 Dec 2026)

- A category's name, short description and photo are edited in one form (owner: "still no way to upload cover art for
  category or little description"). The pencil beside a category in the Shop tab opens Edit category with Name,
  Description and Photo, as a shop's collection is edited everywhere people sell; nothing is saved until Save, and
  Cancel puts the card back. Description is shown where the design marks a category's line with the new
  `data-kit-collection-about`; Photo where it marks `data-kit-collection-photo`. A design with neither shows only Name.
- A product can have one video, up to 5 MB (owner: "also ability to add a video to the product"; earlier, "max of 5mb
  of video"). The product form has a Video part (+ Add a video, Replace, Delete video) taking an MP4 or WebM; it is
  uploaded to the site's media (`/live-edit/upload-video`, and `/media/video` on a hosted site, `max_product_video_kb`,
  5120 by default) and kept in the product's record as `video`. A card design that has no place for a video shows no
  Video part. Ask AI does the same from a video attached to the message, and takes a video off.

## 0.26.8 (16 Dec 2026)

- A dish added to a new category, and a new side, show at once under their own name and price (owner: "add a new dish
  under it and it dissapears"; "sides also have the dissapearance until you publish"). A copied card's name and price
  are marked as the product's own record (`data-kit-record-edit`), and the page drew only `data-edit` at once, so the
  new card showed the words of the card it was copied from until Publish. The page now draws a fresh copy's record words
  as soon as it is made (`content.js`); a card already on the page is left as its form has it.
- Adding a product is quicker (owner: "takes ages to add the product"). A new card's parts were saved one after the
  other; they are now saved four at a time (`fewAtATime` in `live-edit.js`), still within the content API's limit.
- A category can have a photo (owner: "no way to. add image to category"). Where the design marks one
  (`img[data-kit-collection-photo]` outside the category's products list), the Shop tab shows it beside the category's
  name; press it to choose a photo, saved at once with the category's name as its description. A new category starts
  with no photo (`collections-here.js`), so it never shows the one it was drawn from. By chat or voice, the photo on the
  page is changed as any picture is. Package categories are chips and have no photo.

## 0.26.7 (16 Dec 2026)

- A product's description can be formatted (owner: "so that each meal can have further details"; "maybe introduce a
  WYSIWGG editor"; "then wheere is the editor supportinfg the dish details"). The form's Description is now a box with
  Bold, Italic, a bullet list, a numbered list and Link, the way Shopify's product description works. Select words and
  press a button; pasted text comes in plain. It is saved in the same `desc` as before, as a few plain marks (`**bold**`,
  `*italic*`, `- ` and `1. ` lines, `[words](link)`), so a description written before this reads as it did, and the chat
  and the change summary read it as words (`rich-desc.js`). A link is kept only when it goes to a web page, an email
  address, a phone number or a part of the site. The host draws the marks on the page (Go Live's
  `TheProductDescription`).

## 0.26.6 (16 Dec 2026)

- A new category shows and stays, and the search box no longer repeats (owner: "new category added disssapeared";
  "nothing should wait for publish to show"; "why is new category not adding"; the menu's search box "Jollof, egusi,
  suya / Find / All" showed once per new category). Two causes. 0.26.5 took every list from Go Live's page after the
  drawer saved, and that page is the design before the owner's order, so deleted categories came back and new ones were
  hidden: only lists drawn from ticks are taken again (`hosts-lists.js`), and a list emptied by its order keeps a card
  out of sight so a new category's first dish is still drawn at once (`content.js`). And a page section's copy named no
  source, so a new category made after every design category was deleted was drawn from the section above them, here
  and on the published page: a section copy now names the category it was copied from, and a category made before this
  (its id names nothing) standing where the design's categories stood is drawn from the design's first category, in the
  editor and on the server alike (`content.js` aCategoryInTheCollectionsPlace, `MarkupScanner`).

## 0.26.5 (16 Dec 2026)

- A new category's dishes show at once and none is lost (owner: "when you create a category and add dish / the second
  one takes the name if thefirst / then why are reloading happening / then it doesn't show up until publidsh"). A new
  category was drawn with an empty dish list, so its first dish was saved but could not be drawn until Publish, and the
  second add saved the category with only itself, so it took the first one's place. After the drawer saves, the page now
  takes every list as Go Live draws it (not only ticked lists), so new dishes show straight away, and an add keeps every
  dish the last save named even when the page has not drawn it yet (`hosts-lists.js`, new). When Go Live's page cannot
  be read, the drawer still refreshes in place instead of reloading.

## 0.26.4 (16 Dec 2026)

- The Shop tab says what things are in plain words (owner: "make sure it's in a layman terms and not AI jargons"). The
  samples line no longer says they are "not yours to edit": "These products and categories are samples that show the
  design. Swap them for your own." Start afresh: "Clears all the samples so you can add your own." Your products: "Press
  the pencil to change a product, or the bin to delete it." Categories: "Each category is a page of products, like
  (one of the shop's own). Press Choose products to pick what it shows."

## 0.26.3 (16 Dec 2026)

- The editor says category where it said collection (owner: "people are familiar with category in ecommerce than
  course"; asked whether the engine's own word should be category too: "yes please"). The Shop tab's Categories,
  + New category, Manage categories, the product form's Categories and every message about one. A template's own word
  (`data-kit-shop-group`) still wins. Search collections (lists of records a visitor searches) keep their name. Ask AI's
  actions keep their names (add_collection and the rest).
- A setting's heading in the product form sits close to its words (owner: "too much space between header and title"),
  and the extras field says what extras are in plain words, or in the template's own words where it gives a hint
  (owner: "make sure it's in a layman terms and not AI jargons").

## 0.26.2 (16 Dec 2026)

- The sectioned Shop tab's parts are a tab bar (owner, of the chips Menu, Extras, Promos and Shop settings: "i prefer
  segments or proper tab"): one row with the chosen part underlined, kept in view as the part scrolls, moved through
  with the arrow keys, Home and End.
- A new collection's name box says what one is (owner, of "+ New course / Course name": "nothing tells them what it
  means"): the template's words where it gives them (`data-kit-shop-new-hint`), or else a line made from its own
  two words ("A group of extras puts extras together under one name customers see").
- Every form in the Shop tab has Cancel beside its button, closing it (owner: "everry form must have a way to close
  it"; "add product, i changed my mind, cancel should close it").
- Packages stays in the Shop tab when every package and kind of package is gone, with + Add a package (owner, on an
  emptied packages page: "no page controls the shop, the shop controls what shows on the menu and packages"; "because
  there's no entry to create packages"). A list of kinds with no kind left is offered only by that button, never as
  where a product goes by itself.

## 0.26.1 (16 Dec 2026)

- The Shop tab opens on a shop with sections and discount codes or layouts (owner's console on Ann's Kitchen 1.7.0:
  "Failed to execute 'contains' on 'Node'" at the Shop tab). Save shop details showed or hid by the boxes in each
  section, and the layouts and discount codes are saved without a box of their own; each now says where it is.

## 0.26.0 (16 Dec 2026)

- A package is built from the shop's own products (owner: "the thing is we have discounts and we have packages"; "how
  can the current form build packages"; "i should be able to type whats in a package"; "a general shop that would work
  for all ecommerce"). Where a card's list says what is in it (`data-kit-made-from`), its form shows one list: each
  line one of the shop's products with how many (− and +), or words typed in, with + Add a product and + Type a line.
  Under it: what the products cost bought separately, and what the package's price saves. The products picked are
  its Made from, so its stock is counted from theirs; the card's lines are written from them ("2 × Jollof Rice"),
  keeping the typed ones. Made from changed by chat rewrites the card's lines the same way.
- A sale on any product, even one sold by its card. A sale line inside a card (`data-kit-sale`) is read and written
  by Sale and stock like a product page's, from this page or the card's own page. A design that draws its sales
  itself as the words change says so (`data-kit-sale-redraws`), and the drawer then saves without reloading.
- A dish's extras say what they are (owner, of the dish form: "nothing helps novice to understand"). Every group of
  extras shows its extras and prices, offered on the dish or not; the tick reads "Offer Sides with this dish"; the
  form says extras are things a customer adds to the dish for a price; each group says a change shows on every dish
  that offers it; + New group is now + Add a group of extras, like Drinks.
- The Shop tab in sections (owner, shown a drawer of Menu, Packages, Extras and Promos: "this is more prefeerable").
  Where a template names the section its collections are listed under (`data-kit-shop-section`, with
  `data-kit-shop-thing`, `data-kit-shop-group`, and optionally `data-kit-shop-hint` and `data-kit-shop-order`), the tab
  shows one section at a time, chosen from chips: each section, then Promos (sale and stock, offers) and Shop settings.
  Each section lists its collections from every page of the website, each product with its price, with + Add a dish
  (in the template's word) and + New course or + New group of extras. A group of extras says which dishes offer it.
  A template that names no sections keeps the tab as it was, now listing collections from every page that draws them.
- A new card copied from one on sale starts with No sale, not with the sale it was copied from.

## 0.25.9 (16 Dec 2026)

- A dish's extras and their prices are set up in its own form, as food ordering apps do it (owner: "still no way to
  add extras and prices"; "is there a way we can simplify this, this is difficult for novices"; "if there are certain
  ways a thing is done, we can copy it and improve it"). Where "Paid extras offered with it" was a row of ticks, each
  group of extras now shows with its tick and, once ticked, its extras as rows of a name and a price, with × to take
  one out and + Add an extra under it. + New group makes a group there, ticked on the dish. A group's name is changed
  where it is. Save product keeps it all, says first what is missing (an extra with no price, a new group with no
  name), and the page is drawn again in place. A group is the same on every dish that offers it, so an extra and its
  price are typed once. Where the shop cannot make groups from the form, the ticks stay as they were.

## 0.25.8 (16 Dec 2026)

- Nothing done in the drawer reloads the page (owner: "edit collection still reloads the page"; "nothing done on the
  drawer should reload for better UX"). Renaming, deleting or making a collection, moving or removing a product,
  importing products, starting with an empty shop, saving a product's form and saving the products or sale grids now
  save, redraw the page in place and keep the drawer where it was. Only where the design's own script draws a sale as
  the page loads does a product's form or the sale grid still reload, so the sale shows.
- A shop is a shop on every page (owner: "a shop is a shop irrespective of which page i'm on"). The Shop tab lists
  the shop's collections, with Rename, Delete and + Add a product, on a page that does not draw them (Ann's Kitchen's
  home page: its courses are on the menu), read from the page they are on; Open its page opens it there. A product's
  form opened from another page reads its card, and the extras it offers, from the card's own page.
- A product's extras are ticked where its card says them (owner, of Rice's form: "where is the place to add the
  extras and all"). The ticks stand where "Goes with" is, not at the foot of the form; the design's labels ("Goes
  with:", "Allergens:") are no longer boxes in the form; and where the website has no groups of extras left, the form
  says so and where to make one.
- Sale and stock lists every product, dishes sold by their card included, from any page (owner: "None of your
  products can be put on sale here: their pages have no sale price"). A product whose card has no sale price in its
  design says so and has its stock set there; where nothing can go on sale, the grid is Stock alone.

## 0.25.7 (16 Dec 2026)

- The first collection a product makes is named after where it shows, as a collection is called (Ann's Kitchen:
  "Menu"), not after its page's whole title ("Build your plate: the menu", owner's try on 0.25.6).

## 0.25.6 (16 Dec 2026)

- A product can be added to a shop with no collection (owner: "Your shop has no collection to add a product to";
  "even though i don't need a collection"). Once every course on a menu is deleted, as Start with an empty shop does,
  Add a product said to make a collection first and its button did nothing. Now the product makes the shop's first
  collection, named after its page, where the design's own one stood, and goes in it; the owner can rename it later.
- No empty line between the last field of Add a product and what follows when the form has nothing to say there.
- A page whose collections could not be read is read again the next time, never remembered as having none.

## 0.25.5 (16 Dec 2026)

- A product added from the home page is never a package (owner: "it still find a way to internal redirect and create
  it as a package"). The home page's packages, copied from Packages, were the first collection Add a product offered
  there until the other pages had been read; rice pressed in before then went in as a package. That list is never
  offered now, Add waits until the menu's collections are found, and a package section whose kinds cannot be read is
  never a plain collection.
- Add a product saves without leaving the page (owner: "why should adding a product reloads that's a bad UX in
  itself"). A product whose collection is on another page is added there from where the owner is, and the page and
  the Shop tab are brought up to date in place, with no reload.

## 0.25.4 (15 Dec 2026)

- A product never becomes a package unless its collection was chosen (owner: "the fact that a prdct redirects to
  packages after save and become a package is the one to be completely eradicated"). The Shop tab's Add a product goes
  only to a plain collection (a menu course), never to a collection of kinds (Meal packages, Promos), from any page
  and whatever the shop holds; with none to go to, it says so and adds nothing. Only a package collection's own
  + Add a product adds a package.
- The page a new product goes to is the one holding most of the shop's groups (the menu), not the one with most
  products: an owner whose products had gone to Packages kept sending new ones there.
- A package's extras are only the groups left on the menu (owner: "they have been deleted before"; "i will add extras
  myself not preselected for me"). Its panel waits for the menu to be read instead of offering the design's four
  groups meanwhile, and offers none when every group was deleted. None is ticked on a new package.

## 0.25.3 (15 Dec 2026)

- The Shop tab's examples are in the shop's own currency (owner, on Ann's Kitchen: "“Lagos, 1 to 2 days” ₦3,000 ...
  wrong illustration on a CAD shop"). The sign the shop's prices carry is its currency (the host's TheShopsCurrency),
  so a CA$ shop reads "In town, 1 to 2 days" CA$3.00 in Delivery, CA$50.00 for free delivery, CA$2.00 for a code's
  amount off, and the editor's shop guide says the same. A naira shop, or one with no price yet, reads Lagos and naira
  as before (owner, 2 Nov 2026: "any default currency should be Naira").

## 0.25.2 (15 Dec 2026)

- In a shop emptied of its products (Start with an empty shop), Add a product went in the first collection of the page
  it was on (owner, on Ann's Kitchen: "addd product still goes to meal package"): the page that shows most of the shop
  was told only by its products, and there were none. It is now told by the collections the host keeps for an emptied
  shop, so a new product goes on the menu again. A bare price there follows the shop's delivery and free-delivery
  prices (CA$10.00), and the price box's example is one of them.

## 0.25.1 (15 Dec 2026)

- Add a product asks no collection (owner, on Ann's Kitchen: "still asking for collection when you're creating a
  product"; chose "Don't ask, put it on the menu"): name, price and a line, and it goes in the first collection with
  room on the page that shows most of the shop (Ann's Kitchen's menu), said under the form ("It goes in Rice meals").
  A collection's own + Add a product still puts it in that collection. From Packages it no longer lands in Meal packages.
- A price typed as a bare figure is written like the shop's own prices (owner: "the price says 10 like a number no
  currency added"): "10" in a shop priced "CA$14.00" is CA$10.00. A price typed with its sign is kept. The form's
  example is the shop's own price, in its currency.

## 0.25.0 (15 Dec 2026)

- + Add starts a new item empty; Duplicate copies (owner, on Aurelia's rooms and offers: "Duplicate copies, Add starts
  empty"). A card's panel now offers both: + Add puts an empty card beside it (and the list's own + Add one at the
  end), Duplicate an exact copy. The empty card keeps the design's look and the words every card says alike ("From, a
  night", "View room"); everything that is the card's own (its name, facts, line, price, photo, the lines inside it and
  its settings) starts empty, and its panel opens ready to type ("Your new room starts empty"). A gallery's + Add a photo
  and a dropdown's + Add a choice are as before. Ask AI's "add" is the empty one, "duplicate" the copy.
- While editing, an empty part of a card says "Click to add words", and an empty photo is a plain tile, never a broken
  picture.

## 0.24.9 (15 Dec 2026)

- A shop is a shop on every page: the Shop tab's + Add a product is the same form wherever the owner is, and offers
  every collection of the shop, each under the page it is on (read from those pages as the editor draws them). One on
  another page is added there, the editor taking the owner to it. A copy of products set up on another page (a home
  page's packages) and a list of groups are never offered.
- A new product is a new product: it is drawn from a card's markup, as every list item is, but nothing of that card is
  kept. Its photo, description, each part the design names (Serves, Allergens, Price before the promo; never a label),
  each list inside it (down to one empty line) and its settings (the extras it offers) are saved empty under its own
  keys, from a card on the page or, in an emptied list, from the design card the host hands over (`lists[].html`). Its
  line is saved where the page marks its products' records too.
- A list inside a card with every line taken out in the product form keeps its first line, empty, so + Add a line works
  again.

## 0.24.8 (15 Dec 2026)

- The Shop tab's New collection form is spaced like its other fields: the name's label over its box (a `.le-field`), and
  the name, Show it on and Add collection evenly apart.

## 0.24.7 (15 Dec 2026)

- Every collection deleted is never a dead end: the page keeps the design's first collection of each place out of
  sight, where it stood (`<template data-le-kept-collection>`, drawn by the server and kept by the browser's ordering),
  so the Shop tab says "No collections yet" with + New collection and Show it on, and the new one is made in that place.
- Open your collections goes only to a page the host says draws collections (`collectionsOn`), never one with nothing
  to create.

## 0.24.6 (15 Dec 2026)

- + Add a product never ends in "no list to add another to" when the shop has a list on another page: on a page whose
  list is not there (an emptied shop's home page) it opens that page with the form open, and a page sent there is never
  sent back. A page with no collections, in a shop whose collections are on another page, says so in the Shop tab with
  Open your collections.

## 0.24.5 (15 Dec 2026)

- The Shop tab's How customers pay says, in the host's own words where it gives them (`setUpSays`, `setUpOpen`,
  `readySays`), where online payments are set up and where the money goes once they are. Go Live sends every owner to
  one place: Get paid, on the shop's Orders page.

## 0.24.4 (15 Dec 2026)

- A new collection is a new one: it has only the name typed. Its other words start empty, shown as "Click to add
  words" while editing, it holds no products, and its rule starts fresh (Optional, the most portions at its highest),
  whatever the owner set on the group it is drawn from. The same by chat and voice.
- A group of extras' settings are headed "How customers choose from this group" with the design's own explanation.

## 0.24.3 (15 Dec 2026)

- A group of extras is a collection the owner adds and deletes, like a course: + New collection asks "Show it on" when
  a page has more than one place for collections (a menu: the menu itself, or the extras on Build your plate), and
  each collection says where it shows. The pencil renames a group, the bin deletes it, + Add a product fills it.
- A dish's or a package's "Paid extras offered with it" lists the groups as they are, the owner's own included, read
  from the menu page when the package is on another page.
- Ask AI makes a group of extras by chat and voice, and asks where it should show when the page has two places.

## 0.24.2 (15 Dec 2026)

- Every delivery choice can be removed in the Shop tab, the design's first one too, while another is left; the next
  becomes the standard delivery.
- The code a template's pages offer has Remove this code in Offers: its line, code and discount come off every page.
- Start afresh takes that code with the samples, and says the delivery choices stay.

## 0.24.1 (15 Dec 2026)

- Start afresh: while a template's sample products and collections are there, the Shop tab opens on Start afresh.
  One press, one question, and every sample goes; products and collections the owner added stay. The same opens from
  a link (the editor's address with ?start-afresh) and from Ask AI ("remove the sample products").

## 0.24.0 (15 Dec 2026)

- A row of chips that filters products by what each says (a kitchen's Meal packages, Promos, Family packages) is a set
  of collections in the Shop tab: add a product into one, rename one (its chip and every product in it), add one, or
  delete one (its products stay).
- Buttons and tiles drawn from collections (a menu's course buttons, the home page's course tiles) open the Shop tab's
  Collections at the one pressed, instead of a text box. A product's collection word opens its form.
- Add a product works on every page whose groups take products, not only the one with the most.
- Ask AI and voice do the same for these collections.

## 0.23.99 (15 Dec 2026)

- A shop's collections drawn on one page (a menu's courses and groups of extras) are collections in the Shop tab: each
  with its products, renamed with the pencil, deleted with the bin where the design allows, filled with + Add a product,
  and + New collection adds an empty one.
- They work from a clean shop: after Start with an empty shop every collection is still there, and a product added to
  any of them, a new one included, shows its own name and price.
- A product's form says its collection and moves it to another.
- Ask AI and voice do the same: "add Chin chin to Small chops at ₦2,000", "make a Desserts collection", "rename Grills
  to Barbecue", "move the suya to Desserts", "delete Desserts".

## 0.23.98 (15 Dec 2026)

- A part can keep settings of its own (a menu's group of extras: Optional or Required, the most portions on one plate):
  the template declares them with data-kit-part-choices, and pressing any words in the part shows them under its Text
  box. They are saved together and written onto the part, in the editor and when publishing.
- Ask AI and voice change them too: "make swallow optional", "let customers pick up to 3 proteins".
- A shop of cards can start empty (Start with an empty shop), and Add a product puts a new one into the emptied groups.
- The Shop tab lists a menu in its groups, in the site's order (Rice meals, Soups and swallow, then Extras with Sides,
  Swallow, Proteins and Drinks), so an extra is never lost among the dishes.
- A section's panel is called by its heading as it reads now, so renaming the heading renames the panel.
- "Inside this" lists every part of a section, not "the first 24 of 26".

## 0.23.97 (15 Dec 2026)

- A product card the owner copied (a dish added from the Shop tab, or a card's + Add) is its own product while editing:
  pressing it opens its own form, its name and price are saved as its own, and Delete product deletes only the copy.
  Before, the copy opened the product it was copied from, so deleting it deleted the original too.
- A copied card shows the name and price it was saved with while editing, not the original's.

## 0.23.88 (13 Dec 2026)

- One Post settings panel on every blog: Status (Published, Draft, or Scheduled with a day and time), the Date readers
  see picked on a calendar, its Category (one the blog uses or a new one) and its Excerpt. Pressing a post's date opens
  it; so does Post settings on the post's row in Pages, where posts now have a list of their own with Draft and
  Scheduled shown beside them. New post asks for the date and status too.
- Ask AI and voice set the same: "unpublish this post", "publish it on 20 December at 9am", "put it under Hiring".
- A filter button the website made for a category (data-kit-computed="post-category") says where it comes from.

## 0.23.87 (13 Dec 2026)

- Ask AI stays open after a change that draws the page again (a product, a business detail, Undo), at its newest
  answer, so the owner reads what was done and can press Keep or Undo. Before, the conversation closed with the page.
- A product changed by chat says what changed on its card: "price ₦15,000, 1 litre added, 500 ml ₦23,000", "no longer
  sold", "deleted from your shop".
- On a product's own page, "make this ₦16,000" is that product, not a card for another one further down.

## 0.23.86 (13 Dec 2026)

- Ask AI changes a product by chat and voice as its product form does: its name, price, SKU or description, one
  choice's price or SKU ("the 500 ml is now ₦25,000"), a choice no longer sold or sold again, choices added or taken
  out ("add a 1 litre bottle"), its collections, the home page, a photo attached as its first photo, and Delete
  (asked first, in the editor's own window). One Undo puts it all back.
- Ask AI is told every product as its form holds it, the ones on the page first, so it no longer changes a product's
  words on the page that its record draws over.

## 0.23.77 (12 Dec 2026)

- A length priced on its own keeps its price when a colour is added: 12", 16" and 20" at three prices are each
  colour's price too, not all the first one's.
- A single option's price, SKU and Sell sit on a line of their own under its name, and Sell is a tick box again.
- The Publish list never shows a product's record as a broken picture named Photo.

## 0.23.76 (11 Dec 2026)

- A price box takes one price: the shop's currency stands beside it, only a figure can be typed and it is grouped as
  typed (150000 is 150,000). A range typed or pasted ("200 - 300") is not kept, and says why: checkout charges one
  price.
- A price far below the product's others asks "Did you mean ₦200,000?", with Use and Keep.
- Each choice says its prices in words ("18 prices · ₦190,000 – ₦250,000"). When they differ, Set one price for all
  gives them one price, then Apply, then Undo; when they are the same, one box changes them all.
- Placeholders and tooltips with examples on the product form's boxes.

## 0.23.75 (11 Dec 2026)

- Change many prices at once, in a product's form: every combination, or every one with a choice of any option
  ("Every Dark brown"), set to a price, raised or lowered by an amount or a percentage, or no longer sold, as
  Shopify's bulk editor and WooCommerce's bulk actions do.
- Each combination has a Sell tick: one not sold is left off the website and cannot be bought.
- An opened choice shows each combination's words on their own line, with its price, SKU and Sell under them.

## 0.23.74 (11 Dec 2026)

- In a product's form, each choice holds its own price and SKU, instead of a table of prices under the options. With
  several options (length, density, lace, colour), a choice has one price for all its combinations, says Varies when
  they differ, and opens to a price for each.
- Delete and Remove are always red buttons, and the small × on choices, sizes and photos is red.
- Folds in the product form use the editor's line chevron.

## 0.23.73 (11 Dec 2026)

- A blog post is written as one, like a document: headings, lists, quotes, pictures and code blocks are typed with
  shortcuts (`#`, `-`, `>`, three backticks and a language) or picked from a small bar that shows over selected text
  and sits above the keyboard on a phone.
- Code in a post is coloured when the site is published, in the template's own code block with its file name, and
  a new heading, list or quote takes the look of the ones already in the post.
- Changes and the Publish review say a post in words ("Your post: 145 words, 3 code blocks") instead of its markup.
- A product's form fits a phone: it fills the screen and no field hides under Save.
- Add a product offers a group with room, and says so when every group is full.

## 0.23.72 (10 Dec 2026)

- Add a product works again on shops of cards, bookings and vouchers whose products are changed in the product form
  (Arch Lash, Ann's Kitchen, Lacquer Room, Tolvane and others), and on Quillstack, where a class is added with a page
  of its own.
- Add a product is offered only where a product can be added like the others; a clinic's single gift voucher or a
  blog's e-book says why instead of leading to a page that offers nothing.
- Changes and the Publish review say an added product in words ("Product “Ofada rice”: added to “Rice meals” at
  ₦6,500"), a product whose name has a colon is no longer split in two, and a line said twice is shown once.

## 0.23.71 (10 Dec 2026)

- Typing in the SEO, Brand or Shop tab no longer marks the element you had open as unsaved, so Publish no longer
  asks "Discard what you typed?" when nothing was typed.
- A new collection that is refused (a plan's limit) leaves nothing behind.
- The Publish review says a list of product cards by its products: "Added “Ofada rice”", not "4 rice meals".

## 0.23.70 (10 Dec 2026)

- Every shop's products are changed in one place, the product form. A click on a product's name, price or photo,
  wherever it shows (its card, a home page shelf, a price list, a sticky bar), opens its form from the first click,
  and the form's name and price then show everywhere.
- A product sold by its card alone (a dish, a treatment) opens a form that offers what its card shows, and its
  delete takes the card off the page, with Undo to bring it back.
- Add a product works on a shop of cards (Ann's Kitchen) and on one whose kinds each have a page of their own
  (Quillstack's classes and courses).

## 0.23.69 (10 Dec 2026)

- A message from inside a dialog (such as a refusal when creating a collection) shows above the dialog, not behind it.

## 0.23.68 (10 Dec 2026)

- A new collection starts empty: add products to it now, or later from each product's Collections.
- The Publish review names the shop's lists as the Shop tab does: "Your products", "Products in “Summer specials”".
- A product shown as a card on a shared page has no bin that would delete nothing; "Start with an empty shop" is
  offered only where there is something to empty.
- A section added to a page is named in words in the Publish review.

## 0.23.67 (10 Dec 2026)

- The Publish review says a list of products by its products: "Added “Scratch out”", "Took out “Carnauba paste
  wax”", or what a collection shows. A deleted collection no longer leaves a row that reads "Empty".

## 0.23.66 (9 Dec 2026)

- The Shop tab says its actions with icons: a pencil to rename a collection or edit a product, a red bin to delete
  one, each named on hover. Each collection is a card, its name and count with the pencil and bin beside it and its
  other actions below; the shop's own collection says it is your shop page. Every product row has a bin, the
  samples' too.

## 0.23.65 (9 Dec 2026)

- Gift cards are listed in Your products, each opening its own page, with Delete, so every sample can go.
- A new product is never made like a gift card unless you ask for one.
- Renaming a product, or changing its price, in its form changes it in the Shop tab too.

## 0.23.64 (9 Dec 2026)

- "Start with an empty shop" in the Shop tab deletes every product and collection in one go, the samples too, so you
  can add your own from nothing. It asks first, says what goes, and keeps your shop page, empty and ready.
- The Publish review says the shop's lists by name ("Products in “Car care shop”", "Your products") and names the
  deleted pages, rather than "Text: A list of 0 items" or an address.

## 0.23.63 (9 Dec 2026)

- Each collection in the Shop tab has Rename and Delete (never the shop's own collection). Delete asks first: keep its
  products in your shop, or delete them too; a product also in another collection always stays. The Shop tab is open
  again after.

## 0.23.62 (9 Dec 2026)

- Saving, adding or deleting a product no longer flashes the page: it fades across to the page drawn again, at the
  same place, with Your products or the Shop tab still open where you were. (Browsers without page fades reload as
  before, keeping your place.)
- Changes and History say a product's change in words ("Product: Car wash", "Price 3500" to "Price 4000") rather
  than printing what is stored. The SEO tab's fields are named (Page title, Search description) rather than "Text".

## 0.23.61 (9 Dec 2026)

- A product's sizes and their prices are typed in one list in its form: a row for each size, with its name and its
  price ("1L ₦5,000", "2L ₦9,000"), + Add a size, and × to delete one. The first size's price is the product's price.
  A size without a price or a name is asked for before saving. Choices like colour are behind "More choices, like
  colour"; a product with more than one choice opens on them as before.

## 0.23.60 (9 Dec 2026)

- A product added from the Shop tab shows on the page at once: the page is drawn again with the Shop tab still open. It
  showed only after a reload, so a shop whose sample cards were all deleted looked empty.
- A list of a collection's products shows each product once. A deleted product's card no longer comes back as a copy
  of another product's card.

## 0.23.59 (9 Dec 2026)

- A product is changed in one form: its photos (add, replace, move, delete), name, price, SKU, description, options
  with the price of each choice, its collections and whether the home page shows it, saved together. Edit on a product
  in the Shop tab opens it, and so does a click on a product's card, photo, name or price on the page. Edit products
  lists every product with its photo and price, and says when one is in the shop twice. Delete product asks first and
  takes it out of every collection. Where the website does not give the editor its products' records, nothing changes.

## 0.23.58 (9 Dec 2026)

- A new collection starts with no product ticked: you tick the ones it shows. It used to start with the sample
  collection's products ticked, and they came with it.
- It starts like a plain collection with one list of products, not one laid out as an intro, a feature and a pair
  (Car Wash Auto's "Our picks"), so each product shows once.

## 0.23.57 (7 Dec 2026)

- A card with two links to its page (a room's name and its "View room" button) is renamed by its name. Retyping
  the button renamed the room's page to /rooms/view-room/. The words that name the page are looked for in every
  link in the card that opens it: the ones matching its title, else the card's heading, else the first words.

## 0.23.56 (7 Dec 2026)

- Retyping a card's button no longer renames a page every card opens. Each offer on Aurelia's Offers page has a
  "Request this offer" button that opens the one booking form; retyping it renamed Contact & reservations, and the
  published contact page became "Page moved" with none of the owner's changes on it. A page two or more of the
  design's cards in one list open is no card's own, so their words never rename it; a card the owner copied is not
  counted, so renaming a copy still gives it a page of its own (`pageSharedByCards`, pages.js).

## 0.23.55 (7 Dec 2026)

- The space between a list's cards can be changed (owner: "the right drawer has no way to reset those margin and
  padding"; "make sure live edit plug-in can edit them 100%"). A press lands on a card, never on the gap, so a team
  grid's, a timeline's or a row of buttons' spacing could not be reached. A list whose design declares `gap` (with its
  own `data-style`) now offers "Space between the people" beside any card's Move and Delete; it opens the list's panel
  with "Space between them": As designed, None (0) and the usual steps. Saved, rendered (StyleCss) and cleared like
  any other spacing; Ask AI's change cards say it too.
- A list's own panel no longer takes the section around it for one of its cards: a team grid's panel offered "Delete
  this person" and "Move later" for its whole section. It now offers the list's own actions, and is called by the
  list's name ("People"), not "List".
- Ask AI sees each section's, each list's and each card's own style (its spacing, background, corners and the space
  between its cards), so "make the timeline's gap smaller", "no space under the heading" or "a shorter hero" is
  changed by chat and voice exactly as the drawer changes it.
- One of "People" is "a person" ("+ Add a person", not "+ Add a people"); also children, men, women, staff and team.

## 0.23.54 (6 Dec 2026)

- Changing a card's size or other words no longer renames the page the card opens. A card's word box renamed that
  page whenever the box sat inside the card's link, so a product card's "Small · Medium" line, edited, became the
  product page's title, and a link edited on Hearthwell's Home 3 came back under another name after a reload. Only
  the words that name the page (the ones that match its title, else the first words in the link) rename it now
  (`namesItsPage`, pages.js).

## 0.23.53 (6 Dec 2026)

- Adding a product with a name the shop already has asks first ("You already have “Foam cannon”. Add another one
  anyway?"), as Shopify warns of a duplicate (owner: "i see two products added twice": products that did not show on
  the shop page were added again).

## 0.23.52 (6 Dec 2026)

- A shop's products are the same everywhere after its samples are deleted (owner: "the shop and edit products are not
  same"; "should customer who bought a new template delete existing products and adding new ones affects their
  showing on the shop"). Deleting a sample's card saved the shop page's list of cards, and that list then dropped
  every product added afterwards: they were in the Shop tab and Edit products and missing from the shop page. A
  product list drawn from a collection's ticks (`data-kit-ticked`, from the host) now keeps a ticked product the saved
  order does not name, after the others, on the server (MarkupScanner) and in the editor (content.js applyOrder).
- Delete on a product's card unticks it from the collection too, so it does not come back.
- "Delete the card and its page" on a product the owner added removes that product from the shop, as Remove does in
  the Shop tab. It said "That is not a page of this website that can be deleted" and deleted nothing.

## 0.23.51 (6 Dec 2026)

- A calendar card's date is picked once (owner: "let's go"): a card holding a date gets a Date picker at the top of its
  panel, which writes the new day into every box that says it, in that box's own style ("7" → "8", "Mon" → "Tue",
  "Mon 7 Sep 2026" → "Tue 8 Sep 2026"); the page follows, and Save changes saves it. It starts from the day the
  card's words say. A card showing a span ("19 Oct to 23 Oct") keeps its boxes as the way to change it.
- Discard in a card's panel puts the page back: the words typed (and a picked date) stayed on the page until a reload.

## 0.23.50 (5 Dec 2026)

- A product of the owner's own that is not in the shop page's collection is said so in the Shop tab ("Not on your
  shop page: it is not in “Car care shop”"), with Show it, and Show all when there are several (owner: "there are 11
  products in shop but shop is showing only 7"; products added before 0.23.39 with no collection ticked went into none).
- A school's walk: a table's cell has its row's Delete only (a fee cell offered "Delete this text" too); a date written
  in parts names its boxes Day, Month and Weekday; words around a marked word are "Words", never "Text around
  formatted words".

## 0.23.49 (5 Dec 2026)

- A site's own bar lifted clear of the editor's (a phone's Book and Call bar) stays lifted: it is moved without its own
  animation while editing, so a re-measure no longer catches it on its way back down and leaves it under the bar.
- The editor's short messages ("Saved ✓") never take a press: on a phone one sat over the lifted Book bar.

## 0.23.48 (5 Dec 2026)

The page builder, walked as a first-time owner:
- A block added opens its own panel, ready to fill in (the panel closed after every block); a container added brings
  the page back at it, its first column chosen in the Page builder (it reloaded to the top of the page).
- One delete for a block: "Delete this block", never also "Delete this heading", "Delete this photo" or "Remove photo"
  for the one part it holds. A new photo block says "Choose a photo" and starts with no description (it carried
  "Choose an image", which would have been published as the photo's description).
- No "Get these from a link" for a builder column, and no "Press “Style this container”" for the builder's own controls.
- Spacing reads "Space inside, top and bottom" and "Space around it, above and below" (both were "Space above and
  below" in one panel).

Every panel's actions named for what they act on:
- A link is "Delete this link", a menu's link "Delete this menu link", a button "Delete this button".
- An unnamed list of buttons or links, a table's rows and a shop's products are named so ("Button 1 of 2",
  "+ Add a product"; a hero's buttons were "Card 1 of 2", Oxbow Hem's products "Filter 3 of 14"); a list named
  after where it sits ("Footer") names nothing it holds ("+ Add a footer"), and "+ Add item" is "+ Add another".
- "a unit", not "an unit". One "Get these from a link" per panel (a product's description offered it three times).
- No Delete for a form's send button, or for an FAQ question apart from its card's Delete.

## 0.23.47 (5 Dec 2026)

No reload when a panel saves (owner: "make sure no reload happens when on drawer changing anything"):
- Save shop details, Save brand, Save SEO and Remove photo update the page in place and keep the panel where it was,
  with the Publish count; Brand keeps its saved look shown, and Remove photo hides the photo as the published page does.
- Saving Sale and stock or the Products grid still reloads (a sale is drawn by the design's own script as the page
  loads), and comes back to the grid.

The rest of a first-time owner's walk:
- A phone's Book or Call bar is lifted clear of the bar and Ask AI's box above it (it landed under the box).
- A page's "Skip to content" is offered in its header's panels, under "Read aloud by screen readers".
- A card's words that hold another part ("19 years" + its Sample note) each have their box in the card's panel.
- The Publish review shows a WhatsApp number as a number; the upload box names a chosen file once; a new product's
  hint names the shop's own collection of everything; the guide's Publish step shows even before anything is saved.

## 0.23.46 (5 Dec 2026)

- One list of discount codes (owner: "One list"): the code the pages show is the first row of Discount codes, in the
  same box as the others, its words saved where the page keeps them ("Shown on your pages, so customers already know
  it. Always on."). The Shop tab no longer shows "Promo code" and "Promo discount" above a second list.

## 0.23.45 (5 Dec 2026)

- The Publish review names a shop's changes as the Shop tab does ("WhatsApp number for orders", a delivery choice's
  name), never "Text".
- Sale and stock opened from the Shop tab starts without a "back to" the last thing pressed on the page (it read
  "Women" link).

## 0.23.44 (5 Dec 2026)

A first-time owner setting up a shop (Oxbow Hem):
- WhatsApp orders never go to a stranger by mistake: while the shop's number is still the design's sample (the host's
  `sample`), the Shop tab says so in red, and Publish asks first, with "Put my number in" taking the owner to the box.
- Shop is on the bar where the website sells, and the first-visit guide names it, starting with the WhatsApp number.
- Every part that can be changed takes a press while editing, whatever the design's stylesheet says (Oxbow's hero
  headline had pointer-events: none and could not be pressed).
- Adding a product brings it into view, counts it on Publish at once, and its message sits above the Ask AI box.
- Online payment says where it is set up ("Set up payments", the host's `setUp` and `ready`), and the add-product
  example is one of the shop's own products.
- Warnings in the panel are red again (a later rule had greyed them, the price warning included).

## 0.23.43 (4 Dec 2026)

The rest of a first-time owner's walk on Maren Salon:
- The bar is shorter before the first edit: Brand, Changes and Page builder (also tabs of the panel), Redo and Help are
  in More at every width. The bar keeps Edit or Done, Undo, Pages, + Section, + Form, Ask AI, Preview and Publish.
- With no AI credits the first-visit guide starts with clicking words, and Ask AI comes before Publish, saying each
  message uses a credit (its first step had answered a Free owner's first try with a price list).
- The website's own cookie note sits in its place in the page while editing, not over the page, the guide and on a
  phone the bar; its words can be changed there, and it floats again in Preview and once editing is done.
- Get these from a link, on a plan without it, is offered at the foot of a panel rather than above the photo or the
  words; on Pro and Agency it stays first.
- A card's words with no name of their own are named by what they are (Price, Time, Words), not by quoting
  themselves.

## 0.23.42 (4 Dec 2026)

A heading with styled words in it opens whole (a first-time owner's walk on Maren Salon: a press on "Tuesday." in
"Hair you can wear on a *Tuesday.*" opened that word alone, and a new headline typed there read "Hair you can wear on
a Hair that suits your Tuesday."):
- A press on any part of it opens one panel: a box per part in reading order ("Words", "Highlighted words"), the page
  following as they are typed, and one Save changes that writes each part that changed. The box pressed is focused.
- The heading's style, Delete and section controls are where they were. Discard puts every part back.
- Ask AI still changes each part by its own key, as before.
- Only that shape: a heading whose words sit in further markup (lines an animation made, a link), a rich field, a
  price, a sale line, a part from a link or a heading inside a card keeps its own panel.

## 0.23.41 (4 Dec 2026)

The editor says the same thing everywhere (a first-time owner's walk on Maren Salon):
- The first-visit guide matches what is on screen: its cards step rings a card (not a button) and names the card
  panel's buttons as they are; the Brand step lists what the tab holds; the Publish step says the button reads
  Publish, with a count, once a change is saved.
- A photo's panel says photo throughout (Photo, Replace photo, Remove photo), and Remove photo is the same red outlined
  button as every other delete.
- A card's words are in regular type and spaced like every other field.
- The panel's tabs fade at the cut edge while more lie to the right ("Page b" read as a broken word).
- The bar says "Click anything to change it"; the from-a-link window's button says "Change the link".

## 0.23.17 (30 Nov 2026)

0.23.16's change, released again: the tag `v0.23.16` was placed on 0.23.15's code, so never use 0.23.16.

- Adding a video shows the video itself once its link is pasted (owner: "the video isn't previewing after pasting the
  url"): its YouTube or Vimeo player takes the sample's place in the add window, not playing until pressed, and the
  sample comes back for a link that is not a video.

## 0.23.15 (30 Nov 2026)

Get these from a link, found and seen (owner: "i haven't seen it at all"):
- It is the first thing in a card's panel (its words, its photo or its link), not under every word of the card.
- While its steps are open they are all the panel shows, with one Save: the panel's Save changes and Discard and the
  card's own words step aside until the steps close.
- Once saved, the page in the editor shows what the link says (row 1 in card 1, and so on), as visitors will see it
  once published, instead of the design's words. A word for nothing never covers the design's own ("Custom").
- An API that needs headers of its own ("and some other headers"): "It needs other headers" opens a box for them,
  written as the API's docs show them, one a line (`Authorization: Bearer sk_…`, `X-Tenant-Id: 42`). The host sends
  them as written and keeps them encrypted with the key. A key pasted as `Bearer sk_…` is taken as the key alone.

## 0.23.14 (30 Nov 2026)

A list from a link is never edited like the owner's own words ("live edit must recognize dynamic component and not
attempt to edit it like normal text"):
- Pressing a connected card shows the parts filled from the link as "From your link: <field>", with no box to type
  over; the parts the owner kept as their own words stay editable in the same panel.
- A word, photo or link of a connected card pressed on its own says where it comes from, with one button to open
  Get these from a link. No "Replace the photo", "Remove image" or address box for a photo or link the link fills.
- Ask AI, by chat and voice, says the same and changes nothing there.

## 0.23.13 (30 Nov 2026)

A list from a link says a reply's code word as a person writes it: a course level sent as `all_levels` or `beginner`
reads "All levels" and "Beginner" in "They will read", as the host shows it on the published page. Words with a space,
a capital or a figure are someone's own and kept as written.

## 0.23.12 (29 Nov 2026)

A list from a link fills each part by itself where the design already shows the first row (found on LearnKasts, whose
template is its own website):
- Each part starts on the field whose first row reads as the design does there: the same words ("Chief Executive
  Officer" is `role`), the same figure ("1,000" is `participant_minutes`) or the same price ("₦8 per participant-minute"
  is 800 kobo in `price_cents_per_participant_minute`). When several agree, the field the link's names suggest wins.
- A bare figure on a card that writes its prices with a symbol is a quantity, grouped as the design writes it ("3,000"),
  never a second price (the host shows it as `number`).

## 0.23.11 (29 Nov 2026)

Released as 0.23.11: the tag v0.23.9 is on 834dc17f (20 Nov) and v0.23.10 on the merge of #25 (276275a2), so neither
number is used for these changes (a version a cache may already hold is never reused). It carries #25 too.

A list from a link reads a first item that is free, and picks one description (found on LearnKasts, whose first plan
and first course are free):
- A price written as a word for nothing ("Free", "Gratis", "0") is the item's price, in the symbol the list's other items
  write; a 0 from the link is shown in that word, in "They will read" and on the published page (the host keeps it as
  the match's `free`). Before, the price had no part at all, so no field could fill it.
- Only one line is the item's description (its first sentence after the name); its other words (a badge, a chip,
  "Includes") start on "Keep my words" instead of all taking the description field, which repeated one sentence on
  every line of the card.
- A card that is one link as a whole (a course card: its photo, level, name and price inside one link) has no button
  words: its short words were each read as the button's, so its price was never seen.
- A row whose price is shown in the design's word for nothing keeps the design's period too ("Free forever", never
  "Free, a month"), in "They will read" and on the published page.

## 0.23.8 (16 Nov 2026)

The changes below, released as 0.23.8: the tag v0.23.7 was placed on 0.23.6's code (2ab8ccc4), so that number is not
used for them (a version a cache may already hold is never reused).

## 0.23.7 (15 Nov 2026, never released: its tag is 0.23.6's code)

Ask AI adds a row with its words, as + Add then typing does (owner, 15 Nov 2026: "Add Saturday 2pm for Ngozi" must add a
row reading "Sat 2pm", not a copy of the last row):
- A chat's list add or copy may carry the new item's words (`words`, in the order its parts read). The add is the list's
  own (+ Add, or the item's copy, as before); then the item that was not in the list before takes the words, each part by
  the panel's own save, so the chat's one Undo takes back the item and its words together. A word left empty keeps the
  copy's words for that part; a part that only holds others, and a nested list's parts, are not filled.
- Any Kit list, on every adapter: nothing knows a template (`resources/js/new-item-words.js`).
- Ask AI is told every built-in section of the add window on every design (Video, Map, charts, tables, forms, search):
  the page data kept the add window's first 80 sections, and the built-in ones come after a design's own, so a design
  with that many (Quillstack Academy, The Blogger, NewBanger's 116) told Ask AI of no video or map. Now the built-in ones
  always go, first, then the design's own sections up to 120 entries and 8,000 characters of names
  (`libraryForTheChat` in `chat-page.js`), so the page data stays small.

## 0.23.6 (15 Nov 2026)

A map waits for the visitor's press, like the video (owner, 15 Nov 2026: so the templates' "no cookies, no tracking"
stays true):
- Until **Show map** is pressed the map's room shows our own drawn picture of streets and a pin in the template's colours
  (`MAP_PICTURE`, one drawing for every adapter) and the button: no frame, no Google picture, no Google request of any
  kind. The button is a real button, named "Show map of <address>", with a visible focus ring.
- The press swaps in Google's keyless map in the same room (`loading="eager"` now), with no layout shift; an address
  changed afterwards is the map drawn. **Get directions** stays a link to Google Maps in a new tab.
- Under the buttons, in the muted text: "The map loads from Google when you press Show map." (the host's markup and
  React's `note`), hidden once the map shows.
- In the editor the map shows the picture too, and a press anywhere on it (Show map included) opens its panel.
- React and Next.js: `LiveEditMap` does the same (`note` prop).

## 0.23.5 (15 Nov 2026)

- A video too big for a download's file (over the host's video cap, 200 MB) now points to the Video section added in
  0.23.4: "That video is bigger than 200 MB, the most a video can be. Put it on YouTube or Vimeo, then add it with + Add
  a section › Video and paste its link."

## 0.23.4 (15 Nov 2026)

A video from YouTube or Vimeo and a map to an address, the way Wix's and Squarespace's video and map blocks work
(owner's brief, 15 Nov 2026):
- **Video.** Added from the add window with its link (**Video link**); YouTube (`youtube.com/watch`, `youtu.be`,
  shorts, embed, live) and Vimeo (`vimeo.com/<id>`, unlisted, channels, `player.vimeo.com`) only, anything else refused
  where the owner is looking: "Paste a link to a YouTube or Vimeo video." (`embed-links.js`, `embeds.js`). Pressing the
  video opens its panel: **Video link** and **Caption (optional)**, **Save**.
- Visitors see its cover and title with a play button, in a 16:9 frame with no layout shift; nothing from YouTube or
  Vimeo loads until the press, which swaps in `www.youtube-nocookie.com/embed/<id>?autoplay=1` or
  `player.vimeo.com/video/<id>?dnt=1&autoplay=1`. Keyboard and screen reader friendly ("Play: <title>", a button,
  Enter and Space) (`kit-embeds.js`).
- Its title and cover are read from the link by `GET /video?url=` (`VideoController`, `LookUpAVideo`): the service's
  oEmbed (`youtube.com/oembed`, `vimeo.com/api/oembed.json`), the cover fetched and made fit through the site's own
  image store, so no page hotlinks a picture from YouTube or Vimeo (`FindPhotos::offer`). Where it cannot be stored, the
  frame shows the title on the template's colours. A Laravel website keeping its own content has the route too
  (`/live-edit/video`), with no cover to store.
- **Map.** Added with its **Address**; Google's keyless map (`maps.google.com/maps?q=…&output=embed`), lazy and titled
  "Map of <address>", with **Get directions** opening Google Maps' directions in a new tab. Pressing the map opens its
  panel: **Address** and **Button words**, **Save**. Nothing else to set.
- Both are made of the parts every adapter already saves (a link, a picture, words: `data-kit-video`,
  `data-kit-video-link`, `-cover`, `-title`, `-caption`; `data-kit-map`, `-frame`, `-address`, `-directions`), so they
  work on every adapter. The visitor's script (`resources/dist/kit-embeds.js`, its look `kit-embeds.css`) is loaded by
  `embed.js` on a page that holds one, and the editor runs it. React and Next.js: `LiveEditVideo` and `LiveEditMap`
  (`@shipfasts/live-edit-react`).
- **Ask AI, by chat and voice**: told each video and map (`videos`, `maps`, as their panels show them; their link,
  cover, title and address never as fields one at a time), and the add window's Video and Map (`video`, `map`); it adds
  one by typing the link or the address into the add window's box and pressing Add (a refusal is the window's), and
  changes one with the panel's own Save (chatAct `video`, `map`).
- WordPress: a page that holds a video or a map gets the service's `kit-embeds.js` (`Embeds`), cached pages too.

## 0.23.3 (15 Nov 2026)

Storage that really holds, the way Google storage works (owner, 15 Nov 2026: "each plan has a storage capacity"; "ask
them to upgrade for more storage"):
- One figure per website: the files Live Edit stores and whatever the host keeps for it (its published versions, an
  uploaded website's files, files a shop sells) are held to the one limit, `limits.bytes_stored`
  (`Meter::countAlso`, `Meter::stored`).
- A full storage is refused before anything is stored, for an upload, a chosen free photo and a picture Ask AI would
  make (asked before any credits are spent: `storage_full`). Words and edits still save, and nothing kept is touched.
- The refusal carries the host's words and where more storage is got (`Meter::sayWhenFull`, `error.storage`,
  `error.upgrade`), and the editor says it in its own window with **Get more storage**, opened beside the editor, in
  every adapter (the runtime is the same one); a download's file refused for room says it the same way.
- Pictures are counted as they are stored (made fit for a page), not at the size they arrived; `Meter::release` gives
  space back, and `php artisan live-edit:recount-storage [site...] [--dry-run]` measures each site's files on the disk
  and corrects its figure (no file is touched).
- The Shop tab's upload box says the figure that really applies, in the host's words ("This website has 120 MB of its
  256 MB free", or the per-file cap where it is smaller than the room), never a cap bigger than the room.
- A download's file is a picture, a video or a document (owner, 15 Nov 2026: "they are only uploading images, video and
  text"); anything else, and a video over the host's video cap (200 MB) or any file over its file cap (500 MB), is
  refused before it is sent, in the host's words, and checked again when it arrives.
- No video embed exists in the editor yet; a video too big is pointed to YouTube in words only.
- WordPress: unchanged. Its uploads go to the site's own media library, on its own server, so no storage limit of ours
  applies there.

## 0.23.2 (15 Nov 2026)

A download sold on the page (owner, 15 Nov 2026: digital products sold "pay now, then download"):
- The Shop tab shows, beside a product the page sells as a download, the file buyers get once they pay ("File buyers
  download: The Pot.pdf (2.1 MB)", or "No file yet. Add the file buyers download: until then nobody can pay for it."),
  and **Upload the file** / **Replace the file** in the editor's one upload box. It is saved at once with the host
  that keeps it (`window.liveEditShop.downloads`), never on the published website (shop.js, live-edit.js).
- A download's file has no size of its own: it is held only to the room the website's plan leaves (owner, 15 Nov 2026:
  "this depends on their plan"), which the upload box says ("Your plan has 300 MB free"), and the host's refusal says
  how much is free and the plan's next step. It goes straight from the browser to the host's storage, however big (the
  host's `start` gives a presigned upload address, the file is PUT there with its progress shown, `finish` says it
  arrived), and through the host's own `attach` only where its storage gives no upload address (`attachADownload`).
- Ask AI attaches or replaces a download's file by chat and by voice, the same way (owner, 15 Nov 2026: clicks, chat and
  voice are one product): the + beside the message box takes a file as well as a photo where the shop sells downloads
  ("Add a photo or a file to your message"); "this is the cookbook PDF" or "use this for the Zanzibar guide" with the
  file attached is sent through the one upload the Shop tab uses (`attachADownload`), with the same refusals (size,
  kind, room), and said in the Shop tab's words ("The Pot, volume one: buyers now download The Pot.pdf after they
  pay."), saved at once with no Undo, as the Shop tab saves it. The chat is told the downloads (`downloads`, with the
  file each gives now; chat-page.js) and carries out the host's `download` action (chatAct).
- A host without downloads shows nothing new.

## 0.23.1 (14 Nov 2026)

Each blog post's own page, from a link (display only: owner, 14 Nov 2026, "just display for now"):
- A connected list's card button (or title link) can open **Its own page on this website, in the design of your
  "<article>" page**: the host then shows each post (title, date, lead, photo and its words, made safe) in that page's
  design (connected-list.js).
- A card's own page address is worked out from the page's folder, so it is right whether or not the editor's address
  ends in a slash.

## 0.23.0 (14 Nov 2026)

v0.22.0 was tagged on the 0.21.24 code and holds nothing new; this is the next real release.

Dynamic pricing and blog posts from the owner's own system, on our hosted templates (Pro and Agency, decided by the
host: owner, 14 Nov 2026, "make sure dynamic data is pro only"):
- A list's panel offers **Get these from a link**: the owner gives the link and, if it needs one, an access key (or a
  username and password), presses Check the link, and is shown each part of their first item in their own words
  ("Club", "₦4,500", its photo) with the fields the link answered with, one pre-selected; they choose, see how the
  first ones will read ("They will read", with their photos), and Save. Prices in kobo or cents, dates in the design's
  own style, a card's heading as its name even when it is the card's link (connected-list.js).
- A connected list says where it comes from, with Check now, Change and Stop using the link; its Add, Move and Delete
  go, since its rows come from the link. Below the plan that has it, the panel says so with See plans.
- The Publish window says a change the host named as it named it ("Plans | from api.example.com").
- Ask AI's connect opens the list's panel with the link checked and leaves the matches to the owner.
- connected-list.js is served by the embed controller.

## 0.21.24 (14 Nov 2026)

From the Ask AI coverage walk over all 51 templates (375,614 of 377,922 things a click can do at first; every one at
100% with this release and the app's):
- Ask AI is told each part by the name a click shows (part-name.js clickedName: the panel's title, the page's label;
  owner: "the ai ask only needs to learn how the live edit gets the labels when click and replicate same when texted").
- Charts by chat and voice: Ask AI is told each chart (its kind, columns and rows) and changes it with the chart's own
  grid (change_chart); every chart of the layout shown, up to 40 (Tallyline's dashboards carry eleven a layout).
- Icons by chat and voice: chosen by what they show with the icon picker's search (change_icon).
- An empty notice a template names (a school's closure notice) is told to Ask AI, so it can be written by chat.
- Nothing is guessed inside a part a template declares (data-instance): menus, filters, chart toggles and what a
  page draws from data are no longer offered as lists, links or icons to add to. A site without the Kit's markers is
  guessed at as before.
- A grid table's rows and columns are told to Ask AI through the table, not as lists, so they no longer use up the
  80 lists a page tells it (Oxbow & Hem's size guide).

## 0.21.23 (14 Nov 2026)

- A table's cells can be links (owner: "Grid keeps the links", for The Speaker's keynote table): the grid changes a
  name's words and the link keeps going where it went; under the grid, "Where each name goes" lists each linked name
  with Change link, which opens the link panel every other link opens.
- A link drawn as words is called a link ("“Hard Rooms” link"), one drawn as a button a button, in the panel, the
  page's labels and for Ask AI.

## 0.21.22 (14 Nov 2026)

- A section is called by its own heading as the page reads it now, everywhere: the Sections list, its panel, "It goes
  below …", the list of changes, Ask AI and voice. A heading the owner changes renames the section; the designer's name
  only where a section has no heading (873 of 918 sections across the templates were already named by their heading).
  Owner: "how does it know the section i'm talking about".

## 0.21.21 (13 Nov 2026)

- The logo by chat and voice, as Brand does it (owner: "change my logo" was asked "header, footer or both?"): told
  to Ask AI with the business details; an attached photo is uploaded as Brand's Upload your logo does and becomes the
  logo on every page; "the old logo back" puts the design's own back.
- Ask AI's credits are the host's balance as it is now, every page (window.liveEditChat.balance), never the one kept
  with the conversation (owner: the chat said "2 left" beside a dashboard showing 12: "contradicts").

## 0.21.20 (13 Nov 2026)

- The Delete window names the part as everything else does (part-name.js): "Delete this sample note?" where it had
  asked "Delete this text?" of a Sample note; paragraph, heading, button, photo and a field's own name ("price") alike.

## 0.21.19 (13 Nov 2026)

- Every part has a name in the panel, on the page's label and for Ask AI: the template's sample marks are "Sample
  note" (with where they are, "Sample note in What an organiser said"), and words with no name of their own are called
  by what they say ("“Booking January to September 2027”"), never by their section alone (owner: "Delete any sample
  text" was reported as "Jordan Reese (the hero, at the top): deleted").

## 0.21.18 (13 Nov 2026)

Found by the comprehensive audit on The Speaker's real pages (owner: "that's why i said you need a comprehensive audit"):
- Every part says where it is, the parts every page shares too: "Menu bar at the top of every page", "Phone menu, on
  every page", "Footer of every page", and a shared part by its own name ("Cookie notice, on every page"). The menu's
  and the footer's Check a date buttons had said no place.
- The lists inside a page's hidden layouts are no longer sent (The Speaker's home sent Home 2's hero buttons too).
- A list item's words are spaced ("Virtual keynote from", not "Virtual keynotefrom").

## 0.21.17 (13 Nov 2026)

From the owner trying Ask AI and voice on The Speaker:
- Voice: spoken words stay in the box until the mic is tapped again, to check and correct, and Send sends them, as
  dictation does on a phone; a pause never sends a half-said request ("the mic takes pause and send it"; "due to
  accent and noise ... add edit"). No hint is sent to the transcriber, which had written the site's name and the
  page's title into what it heard ("the mic is always appending ...").
- Which part: every list says which section it is in (a page can have six lists called Buttons), a button in a row of
  buttons says which list it is in, the hero is said to be at the top whatever its heading, and parts of the page's
  hidden layouts are not sent ("struggling to delete a check a date button on the hero section").
- The last button can be deleted, by click and by Ask AI, where its section's panel offers + Add a button to bring
  the design's own back ("can't delete the second button"). A list keeps a minimum only where its design says so.
- Ask AI says why a list change was refused as the panel would (full, its fewest, or the end of a move).

## 0.21.16 (13 Nov 2026)

- The Delete window's box of what goes has no stripe down its left: a thin outline on a light tint, as our templates'
  rule says ("but you still added left border i warned you about"). A test now fails any left border or inset left
  shadow 2px or wider in the editor's styles.

## 0.21.15 (13 Nov 2026)

- One name for each part, wherever the owner meets it (owner: "how come we are using another nomenclature"; "why
  not ai ask and voice follow same pattern"). The panel, the label on the page, Ask AI and voice, and the Delete
  window all name a part from one place (`part-name.js`): "Paragraph at the top", "Heading", "Price", the "Book me"
  button, "Photo". The Delete window says photo, not picture.

## 0.21.14 (13 Nov 2026)

- A paragraph is called a paragraph in its panel, as Ask AI and the Delete window call it: the panel had used the
  name the template's designer gave it ("Introduction" for The Speaker's hero paragraph), so the owner asked Ask AI
  to delete the paragraph and was shown an Introduction ("it mistook paragraph for introduction"; "it's not using
  label"). Generic designer words (lead, intro, text, body) no longer name a paragraph or a heading.

## 0.21.13 (13 Nov 2026)

- The Shop tab lists every product, including those sold as cards on a page that shows several (The Speaker's three
  books on The book page, Arch Lash's treatments, Vellumair's gift card): each by its name, its Edit opening the page
  it is on. The Products grid and the sale stay one product per page, so they leave those out, and Edit products is
  offered only when there is a product it can read.

## 0.21.12 (13 Nov 2026)

From the owner trying 0.21.11:
- Ask AI is one conversation for the whole website, carried from page to page ("seems ask AI feels new on each
  page"); each earlier message says which page it was on.
- A photo is the owner's choice: Ask AI searches free photos or makes AI pictures and leaves the choices in front of
  them; the one they press is used, and closing the window keeps the picture ("it went ahead and choose a random
  image").

## 0.21.11 (13 Nov 2026)

Ask AI does everything a click does on The Speaker: 4,640 of 4,640 (the owner: "Let's make the speaker 100"; "the
plug-in that's it's capable of clicks, chat and voice"). Each done with the editor's own controls and saves:
- Tables changed as their grid does; forms as their builder does (its rules: a question the booking needs stays).
- Pictures: a free photo found by words, an AI picture, a description.
- Brand: a palette, a pair of fonts, one colour by its role. SEO: the page's title and description.
- Pages: added (New page), renamed, in or out of the menu, moved, copied, deleted (asked first).
- Sections and forms added from the design's library, by name and where.
- Shop terms (delivery prices, free delivery over, the code, WhatsApp) changed everywhere at once, as the Shop tab.
- Opens Brand, SEO, Shop, Pages, Changes, History, Preview; goes to another page; Undo and Redo.
- A page carrying the design's other layouts hidden is told the one shown.

## 0.21.10 (13 Nov 2026)

Ask AI, built against The Speaker (the owner: "ensure all the parts can be edited with voice or chats"); the coverage
walk went from 59% to 90% of what a click does, and nothing done the wrong way:
- Business details (name, phone, WhatsApp, email, address) are changed for the whole site, as Brand does, never one
  copy that publish overwrites.
- Links: the Kit templates' links are seen at all (marked by their bare key); a link goes to one of the site's pages
  by name, as the link panel's Goes to does.
- "Open in a new tab" is shown only on links whose design keeps it (elsewhere the box saved nothing), and Ask AI is
  told which.
- Cards in a grid move left, right, up and down as the panel's arrows do.
- "Make it bigger" after a change is about the part changed: each answer remembers what it changed.
- Up to 800 parts of a page are told to Ask AI (a home page's FAQ and footer were cut off at 400).

## 0.21.9 (13 Nov 2026)

- What every AI call really cost is kept (the owner: "we need to be sure of the prices since image is not same as
  text"): a new `live_edit_ai_costs` table, one row a paid call (pictures, rewrites; the host adds chat and voice),
  with the provider's own usage and dollars from `live-edit.ai.prices`. Calls refunded to the customer are kept too.
  Ask AI's voice sends how long it listened, for the host to keep.
- Ask AI knows what sits above, below, left and right of each part on the screen ("the paragraph under the Book me
  button", "the one beside the photo"; the owner: "the moat is chatting to replace mouse control").

## 0.21.8 (13 Nov 2026)

- The delete window shows what goes: "Delete this paragraph?" with the paragraph's own words (or the picture) in it
  (the owner: "the modal should show me what content i'm deleting"). A part is named by what it is (paragraph,
  heading, button, picture), never by a template's own name for it ("i requested for a label paragraph, not
  introduction"). Ask AI calls them the same: "Paragraph at the top", "Heading at the top", a button by its words.
- A delete is a button, never red words that read as a link ("a link leads to another page, a button takes action"):
  outlined in a panel, solid red in the window that asks.
- A window that asks something opens above Ask AI, never under it ("you have to close the widget to accept it").
- Ask AI is never offered a part that is already deleted.

## 0.21.7 (13 Nov 2026)

- Delete for one part: a paragraph, a heading, a button or a picture (the owner: "still not possible to delete a
  paragraph"). Its panel has "Delete this ...", asked first; the part goes from the page with no gap, while editing
  too, and Undo or History brings it back. A section hidden from the Pages list still shows faded while editing, so
  it can be shown again.
- Ask AI deletes a part the same way, with the same question first: "remove the paragraph at the top" now works.

## 0.21.6 (12 Nov 2026)

- Ask AI never says your own part is being edited by someone else (the owner: "on my second edit, it said someone is
  already doing the edit. and it's just me"). Before the chat lists the parts teammates hold, the editor makes sure it
  knows who you are; while it does not, no part is called someone else's (the server still refuses a part a teammate
  really holds).

## 0.21.5 (12 Nov 2026)

- Ask AI for someone who has never built a website (the owner: "as a layman and novice scan through and tell me if i
  would be able to use the chat without any guide or support"; then "please fix"):
  - The change is shown where they are looking: the page scrolls the part into view (above the chat on a phone) and
    rings it in blue once, so "Done" is never about something below the screen.
  - On a phone the chat is a sheet over the lower half, so the page stays in view above it.
  - The card names which part changed: "Heading in Talks", "Photo at the top" (a section called Hero is "at the top").
  - The first-time guide starts with the chat ("Tell Ask AI what to change", pointing at the box); clicking words is
    the next step. While the chat is open the guide folds to its pill, without taking the cursor from the chat.
  - The guide's card sits above the chat box where the two would meet (a phone, a narrow window); before, the box hid
    the guide's Next.
  - Starter ideas in plain words ("Add another talk"), never a list of buttons, links or menus.

## 0.21.4 (12 Nov 2026)

- Photos inside Ask AI (the owner: "you're chatting with your website page / Not looking for what to click / Click
  should only come up if it's uploading a file"). The + beside the box attaches a photo to the message, as in ChatGPT
  and WhatsApp: the photo shows above the box, which asks "Where does it go?", and "Make this the main photo" puts it
  there, with Keep and Undo. When the owner asks for a new photo without one, the chat's card offers Upload a photo
  (the file picker, then it is on the page) and Free photos. The photo is saved the way the picture's own panel saves
  it. Needs the app's use_photo answer (Go Live, and the adapters on the same chat service).

## 0.21.3 (12 Nov 2026)

- Ask AI is a chat box that is always there (the owner: "I've seen even chatgpt sites just having a chatbox"; "Ask AI
  about this on the edit tab is valid but shouldn't be the entry point"): "Ask AI to change anything on this page" at
  the bottom right, above the bar on a phone, as ChatGPT, Claude and Gemini show theirs. Clicking into it opens the
  conversation in its place with the cursor in its box; Enter sends; the mic opens it listening. It steps left of an
  open editor panel and comes back when the conversation closes. The chat's code still loads only when it is used.

## 0.21.2 (12 Nov 2026)

- Ask AI right where the owner clicks (the owner: "if i click an element, the toolbar is shorten"; "no where to
  trigger the ask AI"). Ask AI stays on the bar when a part is open, and the part's panel leads with Ask AI about this,
  which opens the chat pointed at that part with ideas for it (Rewrite this, Make this shorter). It replaces the
  panel's separate AI assist: one AI, not two (Rewrite and Shorten stay only where there is no chat).
- Ask AI changes how a part looks: colours, text size, boldness, alignment, line spacing, spacing and corners, with
  the part's own style controls and only what its design allows ("Make this bigger").
- The chat knows the part clicked while it is open, and names the parts at the top as owners say them (Main heading,
  Introduction at the top), so asking without clicking finds them too.
- The getting-started guide stops marking its example once the owner has clicked a part of their own, so what they
  clicked is plainly the part being changed.

## 0.21.1 (12 Nov 2026)

- Ask AI on the adapters (WordPress, HTML, React, Next.js), the same as on Go Live websites. On WordPress, Undo puts
  back only what it knows was there, so an earlier unpublished edit is never wiped. An adapter's owner who runs out of
  credits gets Add AI credits, to their billing page (there is no window over the editor to buy in).

## 0.21.0 (12 Nov 2026)

- Ask AI, a chat beside the page (the owner: "a simple chat box that understand live edit and you can change things
  via chats and pop up widgets if need for things like uploads"; "the chat is built on the live edit"). Ask AI on the
  bar opens it, with a few suggestions from the page. Ask in plain words and the change shows on the page at once,
  with Keep and Undo under the answer. Every change is made the way a press makes it: the same panel, field and Save,
  or the list's own button, so team locks, plan limits, rich text, a link's words and address, list copies and
  History behave as for a click. Removing a section or an item asks first in the editor's own window. Proved on every
  template, page by page (the app's `chat-parity` walk).
- Talking: tap the mic and speak; the words appear as they are said and are sent when you stop talking, as Siri and
  Google Assistant do. The microphone streams straight to the speech service with a short-lived pass from the host
  (OpenAI's live transcription), or the browser's own speech recognition where the host has none; no mic is shown
  where neither can hear.
- + opens the photo chooser for the picture selected, or the page's photos by name.
- AI credits: one a message, given back when nothing could be done ("This one did not use a credit."). With none
  left, the owner buys a pack in the chat (a card window over the editor where the host offers it) and the waiting
  message is sent once the credits are in; a teammate is told to ask the owner.
- Fast to load: the chat's code is fetched on the first press of Ask AI (17 KB, 6 KB gzipped), so the editor loads
  nothing more until then. A request refused with "Too many requests" for a few seconds is waited out and sent again,
  so a copy or a save never fails halfway. A host can answer the chat on its queue (202 with an id); the editor
  collects the answer.
- The Products grid keeps each product it read and reads it again only when it changed.
- Shown where the content API answers the chat (Go Live websites and the cloud adapters); a host turns it off with
  `window.liveEditChat = false`.

## 0.20.26 (10 Nov 2026)

- The add window says what is chosen in it (the owner: "always add form, even when you click on table or chart"):
  opened from + Add a form, choosing a table makes it "Add a table" with "Add this table", a chart "Add a chart" with
  "Add this chart", and back to a form, "Add a form".

## 0.20.25 (10 Nov 2026)

- The outline and handles sit on the element you press on a website that zooms itself on wide screens (the owner,
  on The Speaker: "it clicks a paragraph and shows the border elsewhere"). A page that scales `<html>` (1.25 from
  1880px wide) scaled the editor's own layer a second time; the layer now takes the inverse of whatever zoom the page
  has, read again when the window changes size, so nothing about any one website is assumed.

## 0.20.24 (9 Nov 2026)

- A panel's first field sits right under the panel's title (the owner: "the space between the Heading and the text ...
  not needed"): no empty band and no rule between them. A panel with no title keeps its full space under the tabs.

## 0.20.23 (9 Nov 2026)

Found by the real-editor walk on Oyin Kids:
- A product card that is not on sale (`data-sale-off`) is a card: its name, price and words open the card, not the
  flash-sale grid. Only its sale parts open the sale.
- A countdown's own words ("Ends in", "days", "Last day:") can be changed: pressed, the sale grid offers "Change the
  words".
- On a slow host the Publish button still appears: it waits for the page's content past the first five seconds
  instead of giving up, so a shop whose product pages are being read no longer hides Publish on every reload.

## 0.20.22 (9 Nov 2026)

- A worked-out price opens the flash sale only when it is on a product (its card or its page's buy box). Car Wash Auto
  sells products and lists wash prices copied from its price list; before 1.13.2 those wash prices were marked as a
  worked-out `price`, so pressing one opened the sale grid as if it were a product (owner, 9 Nov 2026: "live edit
  cannot diff between prices and product"). Any other worked-out price now says it comes from the owner's prices
  elsewhere. Proved in the real editor on a Car Wash with the old markers: a wash price explains itself, a product's
  price opens its Price field.

## 0.20.21 (9 Nov 2026)

- A new collection never starts like a page that shows only what is on sale (the host marks it `saleOnly`): on Oyin
  Kids, "Party wear" had copied the flash-sale page, its sale heading and its "only what is on sale" list.
- A shop's products in one grid, as Shopify's Products list (owner, 8 Nov 2026: "live edit should be sufficient to setup
  their store"; "they only go to the dashboard for orders"; the customer case "do we have product categories, featured
  products, etc"). The Shop tab's Edit products opens every product and, under it, each of its sizes, one row each:
  Photo, Name, Price, SKU, Collections, Featured and Stock. Type in a cell, tick a product into a collection (a product
  can be in several) or Featured, then one Save changes; one Undo takes it all back. Each cell writes what the shop
  already reads: the product page's name, price and SKU words (the same keys a click on them saves), a size's price and
  SKU in its row, each collection's products (`structure:products:<page>`), the home page's featured row
  (`structure:products:home`, handed over as `window.liveEditPages.featured`), and stock through the host's
  `KeepsShopStock`. A price typed as a figure is written as the shop writes its prices, and a product's sizes priced as
  it was follow it. An SKU another row has is red, with "Another product has this SKU" in the cell, and is never
  refused. A Columns menu shows and hides columns, remembered in this browser; a column the shop cannot have says why
  (a home page with no row of products, stock before the shop is published). The photo opens the product's page, where
  its photos are changed.
- + New collection, in the grid, on a product's collections and in the Shop tab, makes a collection page like the shop's
  own, named by the owner; from a product's row it starts with that product in it. A grid with changes asks to save them
  first. The Shop tab's Categories are called Collections, as Shopify calls them: one list for both.
- The Shop tab's Delivery has "Customers can pay when it arrives" on each delivery choice (`shop.payOnDelivery`), and
  Offers lists the shop's discount codes after the code the pages name (`shop.offers`): code, % off, an amount off or
  free delivery, an optional last day and number of orders, how many orders used it (read only), and whether customers
  can use it now; + Add a discount code. Checked as the host checks them before anything is saved.
- An SKU in Import products (an optional `sku` column, in any case, the sample file showing the shop's own) and in + Add
  a product (an optional SKU field): one another row, a product the shop sells, or one of the owner's own already has
  is refused with whose it is ("its SKU OYK-1003 is already Kemi gingham dress's").
- A product copied with Give it its own page starts with its own SKU: its source's with "-COPY" (or "-COPY-2"), and each
  size's the same way, so two products never start out sharing one.

## 0.20.20 (9 Nov 2026)

Released as 0.20.20: the v0.20.19 tag was made on the 0.20.18 code before this work reached main, so 0.20.19 is the same as 0.20.18.

- A part the page works out says where it comes from, and a press takes the owner there (owner, 8 Nov 2026: Car Wash's
  service prices and "Hand washes from" said "This number counts itself from the products on this page"; "if it's
  counted for me, a click should lead me there"). Each kind a template marks with `data-kit-computed` has its own
  sentence (a price from the price list, an opening time, a date, a rating, reviews, an SKU, a category, a total), and
  any other kind says it is filled in from elsewhere on the website, never a sentence about products. A part that also
  names its source with `data-kit-from-page` (a page of the website, like `packages/`, or a part of this page, like
  `#find-us`) opens a small window with one button, "Open the price list", that goes to that page in the editor; a part
  of this page is scrolled to. Proved in the real editor on Car Wash: the button landed on the Prices page with the
  price list there to change.

- The sale and stock grid is evenly spaced and nothing in it overlaps (owner, 8 Nov 2026: "make sure nothing is
  overlapping"; "all list items are properly spaced"; "there are some unneeded lines"). On a phone a product's sizes
  open inside its card (the same box and padding), each size a line with its name on the left and its box on the right;
  Price, Sale price and % off share one line of names and one line of values; every card has the same 12px inside and
  10px between; a box being typed in is brought clear of the Save bar stuck to the foot. On a laptop the price that is
  read and the boxes beside it share a line too. Lines that spacing already does the job of are gone: none between
  cells, none above the Save bar, none under the panel's title while the grid is open; light row separators stay.
  Proved by measuring every text, box and button of the grid at 320, 390, 768 and 1440 pixels, while rows are loading
  and with a product's sizes open (`a-flash-sale-is-set-as-a-whole.spec.js`): no two overlap, none runs out of its row,
  its card, the panel's padding or the drawer, and nothing scrolls sideways.
- History (Changes, Published) says what was published the way Google Docs' Version history does (owner, 8 Nov 2026:
  "published changes needs to be fixed too, it's confusing"). Each publish is one entry: who ("You" or the teammate)
  and when ("1 day ago", the exact day and time on hover), then what changed by page and section as they are named
  ("Packages & pricing · Service price list"), with the words before and after ("Price: “₦25,000” → “₦28,000”"), a
  table's cell by its row and column ("Express wash, Saloon / hatchback: “₦9,000”"), a list by what happened ("Removed
  a section"), a sale by what shoppers see ("On sale at ₦49,950 until 15 Nov"; "Sale now ends 15 Nov"). Two changes
  show, "Show all 6 changes" opens the rest; a publish of nothing is not shown; "Show older" at the foot replaces Newer
  / Page 1 of 3; "1 days" is gone. One action an entry, worded for what it does: "Undo these 6 changes", asked first
  with what happens. The versions endpoint now returns each change's words before and after; the sale grid names each
  write by its own product.
- The editor made one system (owner, 8 Nov 2026: "make it professional"; "no border decoration making the app looking
  AI"; "nothing is overlapping"; "especially on the edit tab"; from the editor audit): lines that spacing already does
  the job of are gone (under the panel head and title, above the foot, between fields, groups, sections, Shop rows,
  Help questions, table cells; a light tint marks every other grid row instead), one spacing scale (4 / 8 / 12 / 16 /
  24), one control height (40, 44 on a phone), four type sizes (12, 13, 14, 17) in two weights, blue for Publish alone,
  greys from tokens, rings as outlines, drawn icons in place of typed arrows and crosses, one quiet danger style, the
  editor's own question in place of the browser's confirm, one Save in a card's panel (its foot) with its style in one
  fold, "Inside this" one name a line, a photo's description in a two-line box, "Photo 1 of 6 · 1 of 6" no more. On a
  phone the bar gives way to an open panel; beside a wide grid it moves into the space left of it. Tables and charts
  open in the wide panel. The "On sale" label sits above a product page's price and inside a card's top corner, and
  steps aside while the thing is pointed at. The sale grid opens without waiting for a slow stock answer.

## 0.20.18 (8 Nov 2026)

- A flash sale is set as a whole, in one grid (owner, 8 Nov 2026: "sales card must be editable at once, not each being
  editable one by one"; "just like we can edit tables, cards"; on a countdown, "it should open so that it can be
  edited"; "live edit should be sufficient to setup their store"). A product's sale price, its sale days, a card's sale
  price, a countdown, the new "On sale" label on a card, and "Edit sale and stock" in the Shop tab all open the same
  grid as a table: every product with a tick for On sale, its price, its sale price and its % off (typing either fills
  the other, a typed "49950" reads "₦49,950"), "Same % off for every ticked product", and one Starts and one Ends date
  for the whole sale, with "Ends 15 Nov 2026, in 7 days" and what the countdowns follow. The product pressed is
  highlighted. Saving writes the words the shop already reads on each product page (the sale price as the page writes
  its prices, "No sale" when unticked, days as "8 Nov 2026", "Today", "No end date"), so nothing changes on the server
  or in the templates; one Undo takes the whole sale back. A countdown or a card's sale no longer says "Counted for
  you". While editing, a card or product page whose product is on sale wears a label in the editor's own chrome ("On
  sale · ₦49,950 · ends 15 Nov", "Sale starts 12 Nov", "Sale ended"); pressing it opens the sale. A product's price
  panel offers "Put it on sale ›". The grid opens at once with what is known (the page open and the products read in
  the last ten minutes) and fills in as the other product pages arrive ("Still loading 14 of 22 products. You can start
  now"); a save before then writes only the products shown. Every column is in view at 1440 without scrolling sideways,
  a product's name wraps rather than being cut. "Same % off for every ticked product" fills the ticked products with no
  sale price and asks before changing those with their own ("Change them too" / "Keep their prices"). With nothing on
  sale, the sale starts today. On a phone (600px or less) each product reads as a small card from the same rows: its
  tick and name, then Price, Sale price and % off side by side, each named, then In stock; "Loading…" sits in the price
  until the page arrives. Gift cards are left out (a product the host marks `gift`, or whose page carries data-gift).
- In stock, in the same grid, where the host keeps stock: a product without sizes is counted on its row; a product with
  sizes shows its stock in a few words ("12 in 9 sizes", "2 sizes sold out", "Not counted") and opens its sizes under it,
  each by its own name, to type each count. Empty is not counted, 0 shows Sold out. Saved with the sale by the one Save changes; stock is the host's and is not a draft,
  which the grid says. New host contract `ShipFast\LiveEdit\Contracts\KeepsShopStock` (`stock()`, `saveStock()`),
  behind `GET` and `POST /live-edit/stock` (`live-edit.stock`, `live-edit.stock.update`) inside the editor's own
  middleware; without a binding the column is not shown. A host on the content API claims the route
  (`liveEditApi.routes['/live-edit/stock']`).
- The editor's help answers how to put products on sale, end a sale, change when it ends, set stock, and what selling
  out does, pointing to the grid.
- The table grid (`renderDataGrid`) takes fixed rows, ticks, words that are read, per-cell kinds and a picked row.
- Proved in `a-flash-sale-is-set-as-a-whole.spec.js` and `a-flash-sale-is-set-as-a-whole.test.js`, and in the website's
  real editor on Oyin Kids and Car Wash Auto: the sale set in the grid, published, and a visitor's order recorded at the
  sale price.

## 0.20.17

- "+ Form" on the editor's bar (owner, 8 Nov 2026, on Car Wash Auto: "why is there no create a new form"). Adding a form
  was only in the add window's Forms tab and on the "+ Add a form" pill shown between sections on hover, so an owner
  looking at the bar found none. The bar now has "+ Form" beside "+ Section" (and "Add a form" under More on a phone),
  shown wherever the website has forms to add; it opens the add window on the forms (contact, quote, or start blank),
  where the plan's limit is said as before. "+ Section"'s tip no longer mentions hiding. Proved in
  `sections-on-every-page.spec.js`: the bar's + Form opens the forms; a website without forms shows none.

## 0.20.16

- Undo is ready the moment something is saved. A deleted section (or any change saved without the page reloading)
  left Undo greyed out until the next load, so "Undo brings it back" was not true right after a delete. Undo now hears
  the same count of unsaved changes as Publish. Proved in the website's real editor: every section of Stillwater's
  home page deleted from its panel and put back with Undo, then moved and moved back (14 of 14); and in
  `sections-on-every-page.spec.js`, Undo enabled straight after a delete.

## 0.20.15

- A section is deleted, not hidden (owner, 8 Nov 2026: "fix the idea of hiding a section, i want to be to delete it";
  "it's the section holding table"; "that is not having delete section"). The section that holds a table the owner
  added was taken for one of its own cells, so its panel offered only "Hide this section" and never Move or Delete; it
  now has This section with Move up, Move down, Duplicate and Delete (Remove for a section the owner added), like
  every other section. "Hide this section" (and "Hide this card") is offered nowhere any more: Delete beside Move and
  Duplicate is the one way, as in every site builder people know, and Undo brings a deleted section back. A section
  hidden before this keeps its place and offers one box, "Show this section to visitors again". The panel's buttons,
  the help answer and the walkthrough say move or delete. Proved in the browser: a table added, its section opened
  from the table's grid, Remove pressed, gone from the page; no section of the design offers Hide.

## 0.20.14

- A press on a card opens the whole card (owner, 8 Nov 2026: "If I click on card I should be able to change its
  contents from the drawer"). A word, a price, the card's link or the space between them opens one panel with every
  word of the card, each named ("Name", "Price, saloon", "Car"), the one pressed focused, one Save changes; its photos
  with a Replace button each; "Style ›" (or "Style and where it goes ›" for a link) for the word pressed; the card's
  own style one press away; its move, add and delete below. Menus, galleries, tables, charts and forms keep their own
  panels; a card of one word opens that word as before. Typing in it counts as unsaved (closing asks first, a redraw
  keeps it), and the box pressed takes the focus at once.

## 0.20.13

- The section's tools fold away while something inside it is edited (first-time owner walk, 7 Nov 2026). Opening a
  heading or a price showed the section's name and its add, move, duplicate and delete under the words, half of a
  phone's panel for a one-line edit. They are one line at the end, "▸ This section: 1 of 9 · <its heading>", opened on
  a press; a section opened itself keeps them open.

## 0.20.12

- Words a first-time owner knows (first-time owner walk, 7 Nov 2026):
  - A photo's description is "Describe the photo" ("In a few words, for people who cannot see it and for Google"),
    not "Alt text"; the "Title attribute" field shows only where a photo already has hover words.
  - A field is named by what the template calls it, in parts too: "price-saloon" is "Price, saloon", not "Text";
    "car" is "Car", with more everyday names added (role, rating, hours, eyebrow, ...).
  - A card is named for what its list holds ("Review 1 of 3", "Delete this review"), or "Card" ("Card 1 of 6",
    "Delete this card"), never "List item" or "Item 1 of 6"; a section by its heading as the page reads it now.
  - "Another card opens X too" is said as "This card's link opens the “X” page, as another card's does: a change made
    there shows on both."
- A photo in a section is no longer taken for one photo of a gallery of the page's sections: it offered "← All the
  photos", which opened the page's sections as photos.

## 0.20.11

- Brand shows what the website shows (first-time owner walk, 7 Nov 2026: Business name, Logo and Phone looked empty,
  their values only grey hints). Business name, phone, second phone, email and address open filled with what the page
  says now, and are saved only when changed. Logo shows the logo in use, then "Upload your logo", then "Or paste a
  link to your logo" (it led with "Paste a logo URL").

## 0.20.10

- A photo chosen shows on the page at once (first-time owner walk, 7 Nov 2026). The panel showed the new picture and
  said "This is a preview", while the page kept the old one until a reload: a photo with a srcset (or a <picture>'s
  sources) ignores a new src. The page's picture, or background, now shows the one chosen, its srcset and sources set
  aside meanwhile; Discard puts all of it back, Save keeps the new one (checked on Car Wash Auto's hero).

## 0.20.9

- A card moves where the button says (owner, 8 Nov 2026: "the move should be contextual to how each section or
  container works"; "it's most likely default and won't work for every move"). A move swapped a card with the one
  before or after it in its list, whatever the page drew: in a grid of three reviews "Move down" moved it right, and
  nothing moved a card to the row below. Now each direction is the card drawn that way (moves.js): left and right on
  its row, up and down the nearest card in the row above or below, in the same column; the card takes that card's
  place and the rest close up. A button is offered only where there is a card that way, so the same reviews offer left
  and right on a computer and up and down on a phone, where they stack. Lists drawn in another order than they are
  kept (reversed rows, columns filled downwards) move by where they are drawn; a card that is not drawn (a slide off
  its slider) moves earlier or later in the list.

## 0.20.8

- Adding a card is "+ Add a review" (first-time owner walk, 7 Nov 2026). An item's "Duplicate" is named for what the
  list holds, from its one-word label ("Reviews": "+ Add a review"; "+ Add another" where the label is longer), and
  so is its delete ("Delete this review"). The new one opens at once with all its words in one panel, each named by
  what the design calls it (Quote, Name, Car, Sample note), the first selected so typing replaces it, the page
  following as it is typed, one Save changes; its move and delete below. A review took about nine presses (Duplicate,
  then the quote, the name and the car each in their own panel with their own Save); it takes three.

## 0.20.7

- "+ Section" in the bar opens Add a section (first-time owner walk, 7 Nov 2026). It opened the page's list of
  sections, with adding one more press away; it now opens the add window with Put it at the end of the page, as the
  "+ Add a section" line between sections does. A section's move, delete and remove stay in its own panel.
- The page's list of sections no longer shows the header's hidden screen-reader words as two chips reading
  "“, home”" under "Read aloud by screen readers": that list looked at everything beside it, the header and footer.

## 0.20.6

- The publish review says what was done, the way it was done (first-time owner walk, 7 Nov 2026: "Our promise to
  people is easy of use"). It read "Publish 18 changes" for six things done: a palette chosen in Brand was seven rows
  of "Text #0F2A43", a photo its web address. Now a palette is one row, "Colours: Rose", with its colours shown; a
  pairing of fonts one, "Fonts: Classic"; a photo is shown as the picture, "Photo in “<its section>”"; the brand's
  fields by their own names (Business name, Phone, ...) in the review and in Changes. The number on Publish and in
  the window count the same way (`ChangesAsMade` on the server, `changes-as-made.js` in the editor).

## 0.20.5

- Charts and tables are edited as a grid (owner, 7 Nov 2026: "It should be easy to update the components. Table,
  charts, etc. They are being used by novice"). A press anywhere on a chart or a table opens its figures or cells as a
  small spreadsheet, the way Canva, Google Slides and PowerPoint's "Edit data" show them, with what was pressed ready
  to type in: type in any cell (Enter goes down), + Add a row / + Add a column, ✕ on a row or column to delete it,
  rows copied from Excel or Google Sheets pasted into any cell fill from there, then one Save changes (Undo changes
  puts it back). It replaces a panel per bar, slice or cell with their own move/add/delete buttons. Saving keeps
  every rule of the kind (`chartPlan` and `tablePlan`, shared with pasting): a donut still takes six slices at most,
  a word where a figure goes is refused, and the reason is said in the panel. A chart's figures come before how it is
  drawn; "Paste many rows at once" stays, folded under the grid.
- A cell in an added row and an added column could not be saved ("Unknown setting"): its key carries both
  (`…@<column>@<row>`) and only one was allowed. `EditPolicy` now takes two.

## 0.20.4

- Adding a chart, table or form with none left on the plan says so (owner, 7 Nov 2026: "Then I add to section for chart
  is not working"). The save was refused ("Your plan includes 1 chart or table on this website. Upgrade to add more.")
  but the message went to a toast behind the add window, so Add this section looked dead. The window now reads the
  host's `locked` / `locked_reason`: it shows the sentence above the button, and the button becomes "Upgrade to add
  more", opening the owner's billing page in a new tab (`window.liveEditEditor.billing`; disabled for a teammate, who
  has no billing). Any other refused add is also said in the window.
- A chart or table can go on the left or right of another (owner, 7 Nov 2026: "The charts and other others only have
  above and below. But no left of or right of"). When a chart or table is chosen in Add a section and the page already
  has one the owner added, Put it also offers "On the left of “X”" and "On the right of “X”". The pair is saved in the
  page's arrangement (`"beside": {"add-…": {"of": "add-…", "side": "left"}}`, kept when sections are added and
  dropped when either is removed), placed next to each other in the section order, and said in words on the publish
  review ("Set Table on the right of Chart: bars"). The host lays the two side by side on wider screens and stacks
  them on a phone. Charts and tables only, one partner each.

## 0.20.3

- The AI assist in a text panel is compact (owner, 7 Nov 2026: "the AI credit space was also too big"). It was a
  section heading with its own rule (drawn as a stray short line under the words) and padding, then Rewrite and
  Shorten as two full-width bars: about 180px for two buttons. It is now one group: a slim "AI assist · 48 credits
  left" line and the two actions side by side, each with its cost (about 60px).

## 0.20.2

- Any section can be deleted (owner, 7 Nov 2026: "there is no way to delete a section"). Only a section the owner had
  added offered "Remove this section"; the design's own could only be hidden. Every section's panel now has **Delete
  this section**, as every site builder people know has it: it takes the section out of the page, and **+ Add a
  section** offers it again later. Hide stays for "not now". A page keeps at least one section.
- A table is easy to edit (owner, 7 Nov 2026: "it's difficult to edit table"). A cell's words sit in a span on one side
  of the cell, so a press beside them opened the cell as a "Card": row and column controls, and nothing to type in.
  A press anywhere in a cell now opens its words, first in the panel and ready to type, with the row and column
  controls under them; a table's parts are named Cell and Row, not Card.
- No more empty space in the panel (owner, 7 Nov 2026: "unnecessary spaces between the text and AI credits"). The
  collection editor's list of fields used the panel body's own class name, and its grid stretched every row of every
  panel to fill the drawer; it has a class of its own now.
- The list before Publish says what changed in words (owner, 7 Nov 2026: "publish table shows json and not human
  readable text"). An added section printed its stored arrangement (`{"added":{...}}`) in the Publish window, which
  did not use the words the Changes tab already had; both use them now. A table's rows and columns read "Rows in
  “Plans side by side”: 4 rows", a cell "Table cell: Price a month, Starter", and an added section is named without the
  add window's "· 1 left".

## 0.20.1

- A copied product sold where it stands is a product of its own. On a page that sells each item in place (its own Add
  to bag, no page of its own: The Photographer's prints), a copy the owner made kept the first item's
  `data-kit-product`, so its Add to bag put the first item in the bag at the first item's price. A copy now takes
  `<product>--<copy id>`, on the item and everything inside it. A card that opens a product's page
  (`commerce.product`) is still that product, as before.
- A section with a background photo can be hidden. Its panel is the photo's, and ticking **Hide this section** then
  Save was refused with "Choose a file from your computer or paste an image URL first", because no new picture was
  chosen. A picture's panel holding only a style change now saves the style (19 pages of The Photographer, 7 Nov 2026).
- An arrow at the end of a short link opens the icon picker. The link's pencil sat on the link's corner, over the
  arrow, so pressing the arrow opened the link (The Architect's "View Projects"). On a link holding an icon the pencil
  now sits just above it, clear of it, as it does for a menu's label.
- A section that is itself a list (a case study's gallery, a row of columns that is the whole section) can be moved,
  copied and hidden. Its panel showed only its list's controls, as if the section were one of its own photos; it now
  shows both, the section's (Move up, Move down, Duplicate section, Hide) and the list's (+ Add a photo).
- Words only a screen reader hears are offered from more panels: the link or button they sit in (a logo's ", home"
  beside the business name, which opens Branding) and a list's panel for the hidden heading beside it in its section
  (a portfolio's "Selected work" over a list of the same name, whose section the trail could not reach).

## 0.20.0

- Adding a form is easy to find (owner, 7 Nov 2026: "Adding the form is confusing, and where to add it is not specified"). **+ Add a form** sits beside **+ Add a section** on the line that appears between two sections, after the last section, and in the page's sections panel (+ Section in the bar, or Sections under More on a phone). It opens **Add a form** on the forms alone.
- The add window lists forms first, with tabs over its list (All, Forms, Charts and tables, Search) so each kind is one press, and the search finds "form".
- Where it goes is chosen in the window: **Put it** at the top of the page, below any of its sections, or at the end, starting where you pointed. It used to go at the end, said only in the window's subtitle.
- A form is shown as it will look, in the site's own style and with its own questions, where the host sends a `preview`; before, it was three lines of text.
- On a phone the add window fits the screen: its search, "Put it" and the add button are no longer cut off at the right.
- The picture is of the section chosen in the list (owner, 7 Nov 2026: "the right should preview what the left has selected"). Pointing at a row only lights it, so scrolling the list past other rows no longer changes the picture; the chosen row has an even outline, like the editor's other choices. Only the list scrolls; the picture and its button stay where they are.
- The pages the pictures come from are fetched as soon as the window opens, two at a time, and kept for the visit, and a row pointed at fetches its page first, so a section chosen far down the list shows at once instead of after a second or more of "Loading…".
- Charts, tables and search are shown as they will look (owner, 7 Nov 2026: "should have a preview beyond text"): a chart drawn by the site's own kit-data.js (named by the host as the builder's `kitData`), a table and a search box in the site's style, where the host sends a `preview`.

## 0.19.6

- Fixed: since 0.19.5 a picture over 13 megapixels was refused ("That image has too many pixels to process safely"), so an Openverse original chosen in Free photos, often a large Flickr photograph, could not be used. A picture up to 24 megapixels (a 6000x4000 camera photograph) is now made the size a page needs first, with room to do it (PHP's memory raised to 256 MB for the work, then put back), and stored like any other. Beyond 24 megapixels it is refused as before, so a tiny compressed file still cannot expand into a bitmap of hundreds of megabytes.
- The version the package reports (`LiveEdit::VERSION`) is right again: 0.19.5 still said 0.19.4.

## 0.19.5

- The toolbar's Live Edit mark stays on the narrowest phones (340px); the controls wrap before it goes.
- Free photos, while it loads, shows plain grey boxes instead of a moving horizontal gradient.
- The icon picker scrolls with its drawer.
- Picture imports and resizing run on the queue (a worker must run where the queue is not `sync`), with throttling.

## 0.19.4

- The icon library is calm until you point at an icon (owner, 5 Nov 2026: "It should be grey and maybe come alive on mouse hover"). Every icon tile is a soft grey with the drawing in grey; the one under the pointer or the keyboard comes alive (white tile, the drawing in its own colours, a blue edge, a small lift), and the chosen one stays so. The white-and-dark diagonal behind every tile is gone; a drawing with white lines keeps a dark tile so it can be seen. Reduced motion: no lift.

## 0.19.3

- Fixed: a drawing whose classes look like an icon font's (`<svg class="icon icon-arrow">`, as Car Wash and seven other templates draw their arrows) was read as an icon font once the page came back from the server, so pressing it opened "Icon name: this theme loads its icons from somewhere this page cannot read" instead of the drawing library. An `<svg>`, or anything already offered as a drawing, is never an icon font now. Present since 0.17.

## 0.19.2

- Help answers what owners now ask: how to add a section; move, hide or remove one; add a new form (contact, quote or start blank); change a form's questions; where form answers go; add a chart or a table; whether the team can edit together; and, on a shop, how to keep count of stock. The answer on adding a page names the bar's Pages button (0.19.0 renamed New page). Sections, forms and charts are answered where the website has the page builder, the team where it publishes.

## 0.19.1

- Fixed: in 0.19.0 every save answered "Content service answered 500" in a Laravel app that uses immutable dates (`Date::use(CarbonImmutable::class)`, as many do). The section-lock check expected a mutable date. It now takes either, and a test runs team editing with immutable dates. The whole suite also passes with immutable dates switched on everywhere.

## 0.19.0

0.18.0 was tagged by mistake on the 0.17.0 code; it is identical to 0.17.0.

### The editor the familiar way

- Unsaved changes are asked about before they are lost, as Shopify and Google Docs ask (CONVENTIONS.md, change 4). Closing the tab or reloading with the panel's words not saved (or a Brand or SEO panel waiting to be saved) brings up the browser's own question; leaving from inside the editor (a link in the bar, Open in Pages) or pressing Done editing asks "You have unsaved changes. Leave without saving?" with Leave and Stay. Nothing is asked when nothing is unsaved. The panel's Cancel is now Discard (beside Save changes, Save brand, Save SEO). New: `resources/js/unsaved.js`.
- Pages (CONVENTIONS.md, change 5; Wix's "Pages & Menu"): the bar's + New page is now **Pages**, a list of every page in the order the menu shows them, with + Add page at the top. Each page opens from it; the owner's own pages are renamed, put in or out of the menu, moved up and down (buttons, or drag) among their other pages in the menu, duplicated and deleted; the design's own are duplicated, and deleted where the host keeps deletions (`removedKey`). A checkout, a bag, search results, a brand sheet, a 404, privacy and terms, and a product's or post's own page are listed apart as "Not in menu", and New page no longer offers them as a kind of page to start from. Saved as `structure:pages` and `structure:removed` as before; a deleted design page is named under Changes. New: `resources/js/pages-list.js`.
- An editor without "Can publish" sees **Ask to publish** (Review on a folded phone bar) instead of Publish; pressing it explains that the changes are saved and an admin puts them live, and sends no publish, where before the server's refusal read "Could not publish… try again in a moment". The session payload says `may_publish` (true or false for somebody who signed in with us, null for a host-minted session); a host can also say `liveEditPublishing.mayPublish: false`.
- Words only a screen reader hears (", home" beside a logo) no longer show on the page while editing, whatever the design's stylesheet does; they are in the logo's panel under "Read aloud by screen readers".
- The toolbar is compact and fits every screen (owner, 5 Nov 2026: "dashboard can change to icon to create less space same as ads and tracking"; "they are not responsive on mobile"). A host link may name an `icon` (`dashboard`, `tracking`, `settings`, `help`, `external` or `logout`) and is then a round 44px icon button, its label its accessible name and a tooltip shown on hover and on focus; a link without one keeps its words. Log out is an icon. When the bar would not fit on one line (always on a phone, at 760px and under; on a tablet or a narrow desktop as needed) it folds: Edit or Done, Undo, Publish with its count and a More button stay, and the rest (Redo, New page, Sections, Brand, Search, Changes, Help, Preview, the language, the host's links, Log out) are offered in a More sheet as labelled icons with 44px targets. The sheet closes on a tap outside it, Escape or Back, keeps the keyboard inside it while open and returns it to More; the bar and the sheet keep clear of the iPhone's home bar. New: `resources/js/toolbar-icons.js`.
- The editor's files include `toolbar-icons.js` on the embed endpoint (the folded bar's icons were not served to a site loading the editor from us).

### Team editing: one person per section

Owner, 5 Nov 2026: "if we allow for collaboration, we should lock a section a
team member is working on and publish releases it, otherwise, they override
eachother works".

- A section somebody is editing is theirs until they publish, discard, or leave
  it alone for 30 minutes. Teammates see a dashed outline and "Ada is editing
  this section", and pressing it says so instead of opening it.
- The server refuses (409, in plain words) any save into a section somebody
  else holds, even from a stale page. Two first edits at once: one wins, the
  other is told who.
- Publish puts live only the publisher's own sections, then releases them. A
  teammate's unfinished section stays a draft and stays theirs.
- Discard (`POST /team/discard`) throws away only your own changes and releases
  your sections. Putting back one change is for its author or the owner.
- A lapsed section keeps its changes, still attributed to their author; the
  next person is told "Ada left unpublished changes here" and can continue from
  them, or (owner) discard them.
- The owner or an admin can take over any section, with its unpublished
  changes; the holder is told "Olu took over Hero".
- The Pages list and a page's sections respect the same locks: while a teammate changes the list of pages, the others can open pages but not change the list ("Ada is changing your pages right now"); "+ Add a section" and "Remove this section" say who holds that page's layout.
- Changes and the publish window are split into "Your changes (these go live
  when you publish)" and "Others' changes (not included)", by name.
- History says who published each version and lists its changes by section and
  author ("Ada changed the headline in Hero"). **Undo these changes** takes back
  one version only and leaves later work alone. Restoring a whole version says
  whose published work it undoes and keeps a teammate's drafts.
- Sessions can say who the person is: `EditorSession::begin($site, $editor,
  'owner')`, or `editor: {id, name, role}` on `POST /sessions`. A session that
  says nothing is the website itself and behaves exactly as before.
- New: `GET /team`, `POST /team/claim|heartbeat|release|take-over|discard-left|discard`,
  `POST /versions/{n}/undo`, `live-edit:prune-locks` (scheduled every ten
  minutes), config `live-edit.team.*`, migration
  `2026_11_05_120000_one_person_per_section`.

### Roles: owner, admin, editor

Owner, 5 Nov 2026: "the first person to open is the admin, but can also add
other team member as admin or someone can be promoted to admin".

- `admin` is accepted wherever a role is read (the grant's `role`,
  `editor.role` on `POST /sessions`, `EditorSession::begin`). The owner and
  admins may take over, throw away left changes, put back a teammate's change
  and restore a whole version; an editor may not ("Ask an admin to take over").
- A role change counts on the next request: powers are checked fresh, the
  cached who-is-editing answer forgets a person when their grant changes, and
  `POST /sessions/role` changes a host-named person's sessions at once.
- The Publish button (`pending` on `/content` and `/content/version` for an
  editor) counts only your own changes, what pressing it will publish.
- Restoring a whole version stays out of History, API only, and is refused
  (403) for an editor.

### Caching and load

- `GET /team` costs no database query when nothing changed: a cached answer per
  site and revision, a 304 for the ETag the browser holds, and a key check
  remembered for 30 seconds (forgotten when the key changes).
- What visitors read (`GET /content` and `/content/version` with the public
  key) is remembered for up to 10 seconds per site and language and forgotten
  on every save, publish, restore, undo and discard: 5 fewer queries per page
  view.
- The CORS check remembers a site's allowed addresses for a minute instead of a
  query on every API request; forgotten when the site is saved.
- `tests/load/team-locks.mjs`: 50 editors on one site and 200 other sites
  polling the real API.

### Search, charts and forms cost a page nothing until wanted

- A search costs a published page nothing until it is wanted (the owner, 5 Nov 2026: charts, search and forms must add no Lighthouse issue). `kit-search.js` reads its index only when the search comes within a screen and a half of view, or a visitor reaches for it (focus, pointer, touch), or the address already asks for a record or a search; words typed while it loads are kept as the search. An index may be columns and rows (`v: 2`, `keys` and `rows`: half the bytes of one object per record) and come in `parts` beside it, each read in a task of its own, so a big catalogue makes no long task; v1 (`records`) is still read. The search's look is no longer inside the script: it is `resources/dist/kit-search.css` (from `kit-search-base.js`), which a host writes into the page's head (`<style data-kit-search-base>`); a page without it gets the stylesheet linked from beside the script. Its results keep room while the index is on its way. The script is 8 KB gzipped (was 9.6).
- `resources/dist/kit-carry.js` (1 KB): carrying a record into the quote form (`carry()`, now `kit-carry.js`) on its own, for the form's page, which no longer needs the whole search.
- Search filters: a filter's name sits 6px above its control whatever a template does to labels (before, "Sort by" touched its select, since the rule meant for it matched nothing); filter groups 16px apart and wrapping whole rather than squeezing; From and To 8px from their boxes; every chip, select, box, toggle and Clear 44px tall, above a template's own field heights; on a phone, each filter on a row of its own at the row's width.
- `npm run build:kits` builds `kit-search.js`, `kit-carry.js` and `kit-search.css`.

## 0.17.0

- Search over a collection, for a host that hands the editor its collections (`window.liveEditCollections`; a hosted template whose plan includes it, never a plugin website). A **Search** button and tab keep each collection: open it as a table (a box of the right kind per cell, add, delete, find, Fields to add, rename, retype, reorder and remove fields), add from a spreadsheet (columns matched to fields by their headings, every refused row said with its row number), download as CSV, or make a new one from a spreadsheet. A collection is saved as settings in pages of rows, so it is a draft until published. A search section from the library (`kind: "search"`) opens its own panel: the filters visitors see and cards or rows. `resources/dist/kit-search.js` is the visitor's search (part numbers found with or without dashes, filters from the data's shape, a record's own page, a quote request carried into the form, searches that found nothing told to the host). `EditPolicy::longestValue()` lets a host allow longer values under keys of its own. A search's buttons take the design's own button classes (`data-search-buttons`) and stack on a card; a quote request also sets the form's purpose when one option plainly means buying (or one is marked `data-search-purpose`).
- Forms the owner shapes: where the host hands it over (`window.liveEditForms`, our hosted templates only), pressing a form opens a builder: add, rename, reorder and take off questions, choose each one's kind, whether it must be filled in, its help and its choices, or start blank. Saved once as the form's setting and drawn by the host in the template's own form style. A question a workflow needs (a checkout's, a booking's, an application's) is renamed and moved only; one with answers keeps its kind and is taken off rather than deleted, said in plain words. Read from the markup the first time (`forms.js`, `seedForm`). Changes lists a form's added and removed questions; the section library describes a form entry (`kind: 'form'`).

## 0.16.2

- A product's photos are managed in one place: pressing a thumbnail or a photo of a gallery opens the product's photos, each to replace, move or remove, and + Add a photo. Before, a thumbnail only explained itself and the photos a gallery hides could not be reached.

## 0.16.1

- Shop tab: opening + Add a product no longer makes the editor wider than a phone's screen (the panel scrolled sideways). The form's boxes may shrink, so the upload box's one-line hint is cut with "…" instead.

## 0.16.0

- A logo uploaded in the Brand tab is stored the weight of a logo: 600px at most on its longest side, as WebP (transparency kept) where that is lighter. A 706KB logo is stored at 27KB. Uploads may say role=logo.

## 0.15.99

- A free photo chosen in the editor is stored as the site's own picture, made fit for a page (upright, 2400px at most, web quality), instead of being shown from the photo service's server at its full size (Openverse gave the original file, often 5MB). Only addresses a photo search offered in the last hour are fetched.

## 0.15.98

- A shop's terms on the page (a delivery price, the free-delivery threshold, the code on offer and its percent) open the Shop tab at their field when pressed, where every copy is saved at once; the words around them stay editable on the page.

## 0.15.97

- Every uploaded picture is made fit for a page: turned the way the camera held it, brought down to 2400px on its longest side (live-edit.max_image_edge) and saved at web quality. A phone's 5MB photograph is stored at about 400KB. Before, only a picture replacing one on the page was fitted; logos, backgrounds, share images and product photos went up whole.

## 0.15.96

- On a narrow phone (375px and the like) the editor's bar no longer runs off the screen: Undo and Redo wait under More, and every item gives way before any is cut.

## 0.15.95

- Shop tab: Products shown at a time (8, 12, 16, 24 or 48), how many a shop page shows before Show more products.

## 0.15.94

- Shop tab: Catalogue layout, the template's layouts as small drawings to choose from (filters on top or at the side; a layout for paid plans is shown and chosen only on one).
- Shop tab: + Add a delivery choice and Remove, where the checkout's delivery choices are a list, saved as the page's own Duplicate and Delete save it.

## 0.15.93

- Shop tab: Currency, one choice for what every price is shown and charged in (Naira by default); only the sign changes, never an amount.

## 0.15.92

- Shop tab, rebuilt for owners setting up a shop for the first time: Your products (Edit beside each, Remove beside your own, + Add a product with a name, price, photo and categories, and Add many products from a spreadsheet), Categories (Choose products, Copy, Open), Delivery (each delivery choice's name and price, both yours, and free delivery over), How customers pay, and Offers.
- Every example and placeholder is in naira.
- Import products and a new product's photo use the editor's one upload box, the same as pictures and the logo.

## 0.15.91

- Brand tab: a new name or number keeps the spaces the old one had at its ends, so a link's own words and its marked name stay apart ("About Senior Jay Autocare", not "AboutSenior Jay Autocare").

## 0.15.90

- Brand tab: a link marked for its address only (data-brand-phone="link" and the like) keeps its own words editable; only a marked number or name inside it opens the Brand tab. The v0.15.89 tag was set before this change.

## 0.15.89

- Brand tab: "How customers reach you" sets the phone, second phone, WhatsApp number, email and address once, for every place the page marks them (data-brand-phone and the rest), words and links together. Pressing a marked logo, name or contact opens the Brand tab at that field. A page that marks its own logo keeps it at its own size instead of a small stand-in.

## 0.15.88

- Every adapter is sold as finished: React and Next.js are no longer marked as a preview, now that lists built from data are editable in both. No change to the WordPress plugin's behaviour.

## 0.15.87

- Brand tab: every colour and face under "Fine-tune each colour and face" sits in its own bordered row; the border darkens on hover and while the row is being changed.

## 0.15.86

- Release only: the v0.15.84 and v0.15.85 tags were set one commit early (v0.15.84 before the category products, v0.15.85 on the 0.15.84 release), so neither carried its changes. 0.15.86 carries all of 0.15.84 and 0.15.85; no code changes.

## 0.15.85

- Import products in the Shop tab: a sample file made from the shop (its columns, categories and some of its own products), every row checked before anything is added, each product given its own page and its categories (with the website's host), and the last import taken back.
- A hosted editor is served every module it loads (the new one was missing, so the editor did not start); a test now catches any that is not.

## 0.15.84

- A category's products, ticked in and out: Products beside a category in the Shop tab, and in New category (with the website's host, which draws them as the design's own cards).
- Help answers how to choose the products in a category.

## 0.15.83

- New category starts like the fullest category the menu links (or the fullest of all where the menu links none), not the first one listed, and goes in the menu only where the shop's categories are (with the website's host; found on Car Wash Auto).
- The "Looks like" choice shows the category it starts from.

## 0.15.82

- A shop's categories in the Shop tab: each opens its page, Duplicate copies one with its products, and New category asks only for a name and which category it looks like. The new page is named in its heading, breadcrumb and menu, beside the other categories (with the website's host).
- Help: "?" always opens; a window with a header, guides as rows and questions as an accordion.
- Help for shops: a "Your shop" group of questions, and a "Set up your shop" guide from how customers pay to where orders arrive. Guides ring parts of the editor too, and stay on screen on a phone.
- New page: a page started like another copies that page's own sections (its heading, not another page's); previews show the real page; a kind with nothing to preview shows its outline; "Build it from sections" is a choice beside the pages; the window fits what it holds.
- The guide's pill hides while a dialog is open.
- "Open the checkout page" in the Shop tab centres its words.

## 0.15.81

- The editor's panel puts what you clicked first, ready to type; the card or section it belongs to follows with its actions, then style, folded.
- Words change on the page as they are typed; the footer says when there are unsaved changes, and Cancel puts them back.
- Save is the only main button; removing is a quiet text button at the end of its group.
- A link's page is chosen by name ("Goes to"), with the address under it.
- A price is called Price and says when it has no amount.
- Text size, line height, spacing and corners are steps of a scale.
- Clearer type and contrast, and a focus ring on every control.
- On a phone the panel is a bottom sheet and the bar is one row, with the rest under More.
- What can be edited is outlined for a moment as editing starts, then on hover.

## 0.15.73

- Older templates that mark pictures with `data-edit="image"` now open them in the image editor.

## 0.15.72

- Duplicating an item keeps its words: every field of the original, as edited, is saved under the copy's keys, so a reload or a publish shows them. A copy names the design item it is drawn from, so deleting the original does not change it.

## 0.15.71

- Charts and tables: add a chart (bar, line, donut, funnel, progress, sparkline) or a table to any page, each edited in its own kind's terms.
- Sections can be added to every page, not only new ones.
- A site's modal dialogs (a phone menu, a lightbox) open in place under the editor, so everything in them can be edited and saved.
- The site's own fixed bars (a phone's Book bar, a cookie notice) are lifted clear of the editor's bar while editing.
- A menu button that is only a drawing opens the drawing's panel, which offers to open the menu.
- A copied card's own page is opened by its name; design cards named apart from their page keep "Edit all details".
- The drawing picker lists icon-sized drawings only.
- Security: test dependency happy-dom 21.0.4.

## 0.15.70

- Edit a linked product, article, or project page in one pass from its card, including its editable fields, styles, and options.
- Keep related items and shared page controls out of the linked-detail form; copies with shared pages get their own page before editing.

## 0.15.57

- Fixed image generation status lookups for hosted sites by binding the route's site segment before the generation UUID.
- Limit generation responses to the two options requested, even if a provider returns more.

## 0.15.56

- Reordering, adding, duplicating, and deleting repeated items now updates the page in place without a reload.

## 0.15.55

- Image-generation workers now read new jobs and refund state from the primary database, preventing replica lag from leaving queued jobs stuck and credits reserved.

## 0.15.54

- Retry brief “generation not found” replies while polling the same queued image request, so transient visibility gaps do not interrupt image generation.

## 0.15.53

- Image-generation status and idempotent retry lookups now read from the primary database, preventing false 404s while replicas catch up.

## 0.15.52

- Poll image-generation status only after the service confirms it queued a generation. A rejected request no longer leaves the editor polling a made-up ID and showing a false “still generating” state.

## 0.15.51

- AI image generation now runs as a queued, site-scoped job. The editor receives progress updates instead of waiting on the image provider until the gateway returns 504; retries reuse the same request ID, and failed jobs refund the reserved credits.
- Editing text inside top navigation dropdown links remains supported by the shared runtime.

## 0.15.50

- The edit drawer identifies the repeated item being edited, including its position and visible heading, so customers can tell which product, project or section the fields belong to.

## 0.15.49

- Image generation now returns two options per request and times out before the service gateway, preventing long generation calls from surfacing as gateway 504 errors. Failed generations remain refunded.

## 0.15.48

- Treat `data-code` fields as atomic text in the editor and hosted renderer, so syntax-highlighted code can be edited without leaving the old content behind.

## 0.15.47

The walkthrough now excludes the templates' visually hidden Skip to content links and other hidden targets, so customers are guided to content they can see and edit.

## 0.15.46

The getting-started walkthrough now opens automatically the first time a customer enters edit mode, and Help remains available to replay it. The content step ignores the accessible Skip to content link and guides the customer to real editable page content.

## 0.15.45

The shared editor now guides a first edit in place, following the active Brand, SEO, page content, Changes and Publish controls. After publishing, the walkthrough opens the live preview.

## 0.15.44

The shared editor now recognizes the menu and disclosure tags used by ShipFast templates, including mega-menu, dropdown, mobile-menu and close controls. This release lets existing hosted, Laravel, WordPress, React and Next.js sites receive the editor fix from the shared runtime.

## 0.15.38

When a clickable element also has a background image, clicking the image now opens its image editor. Separate image and link handles let the customer replace the image or edit the destination.

## 0.15.37

The shared asset server now includes `seo.js` in its safe file allow-list. This fixes module loading for deployments serving the editor's source modules instead of the bundled runtime.

## 0.15.36

The shared mapper now assigns save keys to empty background markers, so a marked video poster or other background can be replaced across adapters. SVG controls are exposed to assistive technology while focused in edit mode, avoiding hidden-focus warnings.

## 0.15.35

Hosted sites now have a page-specific SEO drawer for editing the browser/search title and search description. Saved descriptions are included in published page metadata and social descriptions.

## 0.15.34

The site icon picker previews light and dark SVGs against a split light and dark surface, keeping fixed-color marks visible while choosing.

## 0.15.31

The Laravel fallback now reads and mutates only its own installation drafts. Drafts belonging to registered API sites stay private to their site, including when an edit is reverted, published or discarded.

## 0.15.25

Licence status is now checked against the hostname serving the current request.
Its cached answer and outage grace are scoped to that hostname, so a valid
answer for the canonical domain cannot turn editing on for an unlisted
subdomain served by the same WordPress installation.

## 0.15.13

The shared editor runtime now waits for the page's editor marker before
starting, so the toolbar is not lost to a timing race. Invited editors also no
longer get editing controls for regions the developer locked; the API
continues to enforce the same restriction when a save is submitted.

## 0.11.0

The first release since plans were enforced, so most of this is a customer
being told things they were not told before.

**A lapsed licence now says renew.** It said "Invalid or missing API key",
which is the one message guaranteed to send somebody hunting through their
dashboard for a key that was never the problem. A refused save said "Sorry,
you are not allowed to do that". Both now say what happened, and the save
refusal comes back as 402 rather than 401: this is not "you may not", it is
"this needs paying for".

**Page limits.** A plan can cover fewer pages than the site has. Over the
allowance the page is served exactly as a visitor sees it, published words and
all, with a dismissable strip saying why the editor is not there and where to
go. Nothing about the website itself changes, here or anywhere else.

**Every page is its own page.** Without pretty permalinks WordPress calls them
all "/", and the plugin took that at face value, so every page of such a site
shared one set of keys: editing About wrote over the home page. Sites with
permalinks switched on are unaffected and nothing is re-tagged for them.

**The service address is filled in.** It was an empty box every customer typed
by hand, and a URL typed by hand is a URL with a typo in it.

### Upgrading

Replace the plugin folder, or upload the zip through Plugins → Add New →
Upload. Settings are untouched.

Built with `bin/build-wordpress-plugin`, which takes the version from the
plugin header so the file cannot claim to be something the code is not.
