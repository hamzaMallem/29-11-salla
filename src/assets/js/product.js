import 'lite-youtube-embed';
import BasePage from './base-page';
import Fslightbox from 'fslightbox';
import { ProductGallery } from './partials/product-gallery';
window.fslightbox = Fslightbox;
import { zoom } from './partials/image-zoom';

class Product extends BasePage {
    onReady() {
        app.watchElements({
            totalPrice: '.total-price',
            productWeight: '.product-weight',
            beforePrice: '.before-price',
            startingPriceTitle: '.starting-price-title',
        });

        // Initialize enhanced product gallery
        const productId = document.querySelector('[id^="product-"]')?.id?.replace('product-', '');
        if (productId) {
            this.productGallery = new ProductGallery(productId);
        }

        this.initProductOptionValidations();
        this.initVariantSelectors();

        if(imageZoom){
            // call the function when the page is ready
            this.initImagesZooming();
            // listen to screen resizing
            window.addEventListener('resize', () => this.initImagesZooming());
        }

        // Initialize upsell slider
        this.initUpsellSlider();
    }

    /**
     * Enhanced variant selector with active states
     */
    initVariantSelectors() {
        // Color/Image variant options
        document.querySelectorAll('.product-option-selector').forEach(selector => {
            selector.addEventListener('click', (e) => {
                const option = e.currentTarget;
                const optionGroup = option.closest('.product-option-group');

                // Remove active from siblings
                optionGroup?.querySelectorAll('.product-option-selector').forEach(s => {
                    s.classList.remove('option-active');
                });

                // Add active to clicked
                option.classList.add('option-active');

                // Trigger image change if has image data
                const imageId = option.dataset.imageId;
                if (imageId && this.productGallery) {
                    this.productGallery.switchToImageById(imageId);
                }
            });
        });

        // Size/Text variant options
        document.querySelectorAll('.s-product-options-option input').forEach(input => {
            input.addEventListener('change', (e) => {
                const label = e.target.closest('label') || e.target.nextElementSibling;
                const parent = e.target.closest('.s-product-options-option');

                // Update active states
                parent?.querySelectorAll('label').forEach(l => l.classList.remove('option-active'));
                label?.classList.add('option-active');
            });
        });
    }

    /**
     * Initialize upsell products slider
     */
    initUpsellSlider() {
        const upsellSlider = document.querySelector('.upsell-products-slider');
        if (!upsellSlider) return;

        // Lazy load product cards in upsell section
        const lazyCards = upsellSlider.querySelectorAll('.lazy');
        if (document.lazyLoadInstance) {
            document.lazyLoadInstance.update(lazyCards);
        }
    }

    initProductOptionValidations() {
      document.querySelector('.product-form')?.addEventListener('change', function(){
        this.reportValidity() && salla.product.getPrice(new FormData(this));
      });
    }

    initImagesZooming() {
      // skip if the screen is not desktop or if glass magnifier
      // is already crated for the image before
      const imageZoom = document.querySelector('.image-slider .magnify-wrapper.swiper-slide-active .img-magnifier-glass');
      if (window.innerWidth  < 1024 || imageZoom) return;
      setTimeout(() => {
          // set delay after the resizing is done, start creating the glass
          // to create the glass in the proper position
          const image = document.querySelector('.image-slider .swiper-slide-active img');
          zoom(image?.id, 2);
      }, 250);
  

      document.querySelector('salla-slider.details-slider').addEventListener('slideChange', (e) => {
          // set delay till the active class is ready
          setTimeout(() => {
              const imageZoom = document.querySelector('.image-slider .swiper-slide-active .img-magnifier-glass');
    
              // if the zoom glass is already created skip
              if (window.innerWidth  < 1024 || imageZoom) return;
              const image = document.querySelector('.image-slider .magnify-wrapper.swiper-slide-active img');
              zoom(image?.id, 2);
          }, 250)
      })
    }

    registerEvents() {
      salla.event.on('product::price.updated.failed',()=>{
        app.element('.price-wrapper').classList.add('hidden');
        app.element('.out-of-stock').classList.remove('hidden')
        app.anime('.out-of-stock', { scale: [0.88, 1] });
      })
      salla.product.event.onPriceUpdated((res) => {

        app.element('.out-of-stock').classList.add('hidden')
        app.element('.price-wrapper').classList.remove('hidden')

        let data = res.data,
            is_on_sale = data.has_sale_price && data.regular_price > data.price;

        app.startingPriceTitle?.classList.add('hidden');

        app.productWeight.forEach((el) => {el.innerHTML = data.weight || ''});
        app.totalPrice.forEach((el) => {el.innerHTML = salla.money(data.price)});
        app.beforePrice.forEach((el) => {el.innerHTML = salla.money(data.regular_price)});

        app.toggleClassIf('.price_is_on_sale','showed','hidden', ()=> is_on_sale)
        app.toggleClassIf('.starting-or-normal-price','hidden','showed', ()=> is_on_sale)

        app.anime('.total-price, .product-weight', { scale: [0.88, 1] });
      });

      app.onClick('#btn-show-more', e => app.all('#more-content', div => {
        e.target.classList.add('is-expanded');
        div.style = `max-height:${div.scrollHeight}px`;
      }) || e.target.remove());
    }
}

Product.initiateWhenReady(['product.single']);
