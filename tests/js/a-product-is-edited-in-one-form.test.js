import { describe, expect, it } from 'vitest';
import { combinationsOf, moved, photoShown, productToSave, renderProductForm, renderProductsList } from '../../resources/js/product-form.js';
import { renderShopPanel } from '../../resources/js/shop.js';

/*
 * Shops step 3: a product is one record (shop.product:<id>), changed in one form: its photos, name, price, SKU,
 * description, options with the price of each choice, its collections and the home page. Save writes the record and
 * only the collection lists that changed; a first-time owner never meets a grid or a term to look up.
 */
const record = {
    name: 'Ceramic coat', price: '₦45,000', sku: 'CC-1', desc: 'Six months of shine.',
    photos: ['assets/images/coat.jpg', 'https://cdn.example.com/coat-2.jpg'],
    options: [{ name: 'Size', hint: '', values: ['Small', 'Large'] }],
    prices: { Large: { price: '₦60,000', sku: 'CC-L' } },
};
const product = () => ({ id: 'ceramic-coat', key: 'shop.product:ceramic-coat', record: JSON.parse(JSON.stringify(record)), saved: true });
const input = (form, label) => {
    const tag = [...form.querySelectorAll('label')].find((one) => one.textContent.trim() === label);
    return tag ? form.querySelector(`#${CSS.escape(tag.htmlFor)}`) : form.querySelector(`[aria-label="${label}"]`);
};
const type = (box, value) => {
    box.value = value;
    box.dispatchEvent(new Event('input', { bubbles: true }));
};
const pressed = (container, text) => [...container.querySelectorAll('button')].find((one) => one.textContent.trim() === text || one.getAttribute('aria-label') === text);

describe('a product is edited in one form', () => {
    it('works out every combination of its options, and keeps only prices that differ', () => {
        expect(combinationsOf([{ values: ['S', 'M'] }, { values: ['Red'] }])).toEqual(['S · Red', 'M · Red']);
        const answer = productToSave({ ...record, prices: { Small: { price: '₦45,000', sku: '' }, Large: { price: '₦60,000', sku: 'CC-L' } } });
        expect(answer.record.prices).toEqual({ Large: { price: '₦60,000', sku: 'CC-L' } });
        expect(productToSave({ ...record, name: '' }).error).toBeTruthy();
        expect(moved(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
        expect(photoShown('assets/images/coat.jpg', 'https://site.test/')).toBe('https://site.test/assets/images/coat.jpg');
        expect(photoShown('/storage/x.jpg', 'https://site.test/')).toBe('/storage/x.jpg');
    });

    it('shows what it has: its photos in order, its words, its options and the price of each choice', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: product(), save: async () => {}, upload: async () => '/u.jpg', photoBase: 'https://site.test/' });

        const photos = [...container.querySelectorAll('.le-product-photo img')].map((img) => img.getAttribute('src'));
        expect(photos).toEqual(['https://site.test/assets/images/coat.jpg', 'https://cdn.example.com/coat-2.jpg']);
        expect(container.querySelector('.le-product-photo-first').textContent).toBe('On cards');
        expect(input(container, 'Name').value).toBe('Ceramic coat');
        expect(input(container, 'Price').value).toBe('45,000');
        expect([...container.querySelectorAll('.le-product-value > span, .le-product-value-head > span')].map((one) => one.textContent)).toEqual(['Small', 'Large']);
        expect(input(container, 'Price of Large').value).toBe('60,000');
        expect(input(container, 'Price of Small').value).toBe('');
    });

    it('saves the record, the collections that changed and the home page, then says so', async () => {
        const container = document.createElement('div');
        const saved = [];
        let said = '';
        const collections = [
            { id: 'shop', title: 'Car care shop', productsKey: 'products.shop', has: ['ceramic-coat', 'wax'] },
            { id: 'new', title: 'New in', productsKey: 'products.new', has: ['wax'] },
        ];
        const featured = { key: 'featured', has: [], title: 'Bestsellers' };
        renderProductForm({ container, product: product(), collections, featured, save: async (key, value) => saved.push([key, value]), done: (message) => { said = message; } });

        type(input(container, 'Name'), 'Ceramic coat pro');
        const ticks = [...container.querySelectorAll('.le-product-collections input')];
        ticks[1].checked = true;
        ticks[1].dispatchEvent(new Event('change'));
        const home = container.querySelector('.le-product-featured input');
        home.checked = true;
        home.dispatchEvent(new Event('change'));
        pressed(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(saved.map(([key]) => key)).toEqual(['shop.product:ceramic-coat', 'products.new', 'featured']);
        expect(JSON.parse(saved[0][1]).name).toBe('Ceramic coat pro');
        expect(JSON.parse(saved[1][1])).toEqual(['wax', 'ceramic-coat']);
        expect(JSON.parse(saved[2][1])).toEqual(['ceramic-coat']);
        expect(said).toContain('Ceramic coat pro is saved');
    });

    it('adds, moves and deletes photos', async () => {
        const container = document.createElement('div');
        const saved = [];
        renderProductForm({ container, product: product(), save: async (key, value) => saved.push([key, value]), upload: async () => '/storage/new.jpg' });

        const picker = container.querySelector('input[type=file]');
        picker.click = () => {};
        pressed(container, '+ Add a photo').click();
        Object.defineProperty(picker, 'files', { value: [new File(['x'], 'new.jpg', { type: 'image/jpeg' })], configurable: true });
        picker.dispatchEvent(new Event('change'));
        await new Promise((resolve) => setTimeout(resolve, 0));
        pressed(container, 'Move photo 3 earlier').click();
        pressed(container, 'Delete photo 1').click();
        pressed(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(JSON.parse(saved[0][1]).photos).toEqual(['/storage/new.jpg', 'https://cdn.example.com/coat-2.jpg']);
    });

    it('adds an option with its choices, each priced in the table', async () => {
        const container = document.createElement('div');
        const saved = [];
        const start = product();
        start.record.options = [];
        start.record.prices = {};
        renderProductForm({ container, product: start, save: async (key, value) => saved.push([key, value]) });

        pressed(container, '+ Add an option, like Size').click();
        type(input(container, 'Name').closest('.le-product-form').querySelector('.le-product-option input'), 'Size');
        const choice = input(container, 'Add a choice to option 1');
        choice.value = 'S, M';
        choice.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        type(input(container, 'Price of M'), '₦50,000');
        pressed(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        const said = JSON.parse(saved[0][1]);
        expect(said.options).toEqual([{ name: 'Size', hint: '', values: ['S', 'M'] }]);
        expect(said.prices).toEqual({ M: { price: '₦50,000', sku: '' } });
    });

    it('gives each size its price in one row, the first size\'s price the product\'s (owner, 9 Dec 2026: "dead simple")', async () => {
        const container = document.createElement('div');
        const saved = [];
        const start = product();
        start.record.options = [];
        start.record.prices = {};
        renderProductForm({ container, product: start, save: async (key, value) => saved.push([key, value]) });

        expect(container.querySelector('.le-product-part-sizes').hidden).toBe(false);
        expect(container.querySelector('.le-product-part-options').hidden).toBe(true);
        pressed(container, '+ Add a size').click();
        type(input(container, 'Size 1'), '1L');
        type(input(container, 'Price of size 1'), '₦5,000');
        pressed(container, '+ Add a size').click();
        expect(input(container, 'Price of size 2').value).toBe('5,000');
        type(input(container, 'Size 2'), '2L');
        type(input(container, 'Price of size 2'), '₦9,000');
        expect(input(container, 'Price').closest('div[hidden]')).not.toBeNull();
        pressed(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        const said = JSON.parse(saved[0][1]);
        expect(said.price).toBe('₦5,000');
        expect(said.options).toEqual([{ name: 'Size', hint: '', values: ['1L', '2L'] }]);
        expect(said.prices).toEqual({ '2L': { price: '₦9,000', sku: '' } });
    });

    it('shows the sizes a product has, renames one with its price, and asks for a price a size lacks', async () => {
        const container = document.createElement('div');
        const saved = [];
        renderProductForm({ container, product: product(), save: async (key, value) => saved.push([key, value]) });

        expect([...container.querySelectorAll('.le-product-size-name')].map((box) => box.value)).toEqual(['Small', 'Large']);
        expect([...container.querySelectorAll('.le-product-size-price input')].map((box) => box.value)).toEqual(['45,000', '60,000']);
        type(input(container, 'Size 2'), 'Big');
        pressed(container, '+ Add a size').click();
        type(input(container, 'Size 3'), 'Trade');
        type(input(container, 'Price of size 3'), '');
        pressed(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(saved).toEqual([]);
        expect(container.querySelector('.le-product-error').textContent).toBe('Give Trade a price, like ₦5,000.');

        pressed(container, 'Delete size Trade').click();
        pressed(container, 'Save product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(JSON.parse(saved[0][1]).prices).toEqual({ Big: { price: '₦60,000', sku: 'CC-L' } });
    });

    it('keeps colour and the rest in Options, behind a link, and opens there for a product that has them', () => {
        const container = document.createElement('div');
        const start = product();
        start.record.options.push({ name: 'Colour', hint: '', values: ['Red', 'Blue'] });
        renderProductForm({ container, product: start, save: async () => {} });
        expect(container.querySelector('.le-product-part-sizes').hidden).toBe(true);
        expect(container.querySelector('.le-product-part-options').hidden).toBe(false);

        const plain = document.createElement('div');
        renderProductForm({ container: plain, product: product(), save: async () => {} });
        pressed(plain, 'More choices, like colour').click();
        expect(plain.querySelector('.le-product-part-options').hidden).toBe(false);
        expect([...plain.querySelectorAll('.le-product-value > span, .le-product-value-head > span')].map((one) => one.textContent)).toEqual(['Small', 'Large']);
    });

    it('hides the price table where the design shows one price for every choice', () => {
        const container = document.createElement('div');
        renderProductForm({ container, product: { ...product(), priced: false }, save: async () => {} });

        expect(container.querySelector('.le-product-price-table')).toBeNull();
        expect(container.textContent).toContain('This design shows one price for every choice.');
    });

    it('asks before deleting the product', async () => {
        const container = document.createElement('div');
        let gone = 0;
        let asked = null;
        renderProductForm({ container, product: product(), save: async () => {}, ask: async (question) => { asked = question; return true; }, remove: async () => { gone += 1; } });

        pressed(container, 'Delete product').click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(asked.title).toBe('Delete Ceramic coat?');
        expect(gone).toBe(1);
    });

    it('lists every product with its photo and price, and says when one is in the shop twice', () => {
        const container = document.createElement('div');
        const opened = [];
        const products = [product(), { id: 'coat-2', key: 'shop.product:coat-2', record: { ...record, photos: [] } }];
        renderProductsList({ container, products, open: (one) => opened.push(one.id), alike: [['ceramic-coat', 'coat-2']], photoBase: 'https://site.test/' });

        expect(container.querySelector('.le-products-list-photo').getAttribute('src')).toBe('https://site.test/assets/images/coat.jpg');
        expect(container.textContent).toContain('“Ceramic coat” is in your shop 2 times.');
        container.querySelectorAll('.le-products-list-open')[1].click();
        expect(opened).toEqual(['coat-2']);
    });

    it('opens the form from the Shop tab, where the host gives the records', () => {
        const container = document.createElement('div');
        const opened = [];
        renderShopPanel({
            container,
            config: { products: [{ id: 'ceramic-coat', name: 'Ceramic coat', href: '/edit/products/ceramic-coat' }] },
            save: async () => {},
            products: () => {},
            openProduct: (id) => opened.push(id),
        });

        const edit = pressed(container, 'Edit Ceramic coat');
        expect(edit.tagName).toBe('BUTTON');
        edit.click();
        expect(opened).toEqual(['ceramic-coat']);
        expect(container.textContent).toContain('Every product with its photo and price: press one to change it.');
    });

    // An owner on a phone, 11 Dec 2026: the Price box sat behind the Save bar at the bottom of the panel.
    it('brings a field out from under the Save bar when it is pressed, and leaves one in clear view alone', () => {
        const container = document.createElement('div');
        document.body.append(container);
        renderProductForm({ container, product: product(), save: async () => {}, upload: async () => '/u.jpg', photoBase: 'https://site.test/' });
        const foot = container.querySelector('.le-product-foot');
        const at = (node, top, bottom) => { node.getBoundingClientRect = () => ({ top, bottom, left: 0, right: 300, width: 300, height: bottom - top }); };
        at(foot, 700, 770);
        const price = input(container, 'Price'), name = input(container, 'Name');
        const moved = [];
        price.scrollIntoView = () => moved.push('price');
        name.scrollIntoView = () => moved.push('name');

        at(name, 300, 340);
        name.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        at(price, 720, 760);
        price.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));

        expect(moved).toEqual(['price']);
        container.remove();
    });
});

