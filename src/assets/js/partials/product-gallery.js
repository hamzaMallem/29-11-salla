/**
 * Enhanced Product Gallery Handler
 * Handles image switching, variant selection, zoom, and thumbnails
 */

export class ProductGallery {
    constructor(productId) {
        this.productId = productId;
        this.slider = document.querySelector(`#details-slider-${productId}`);
        this.activeImageIndex = 0;
        this.variantImages = {};

        this.init();
    }

    init() {
        if (!this.slider) return;

        this.bindThumbnailClicks();
        this.bindVariantChanges();
        this.bindKeyboardNavigation();
        this.preloadImages();
    }

    /**
     * Handle thumbnail clicks for image navigation
     */
    bindThumbnailClicks() {
        const thumbnails = this.slider.querySelectorAll('[slot="thumbs"] > div');

        thumbnails.forEach((thumb, index) => {
            thumb.addEventListener('click', () => {
                this.goToSlide(index);
            });
        });
    }

    /**
     * Navigate to specific slide
     */
    goToSlide(index) {
        if (!this.slider) return;

        // Use Salla slider's built-in method
        this.slider.slideTo(index);
        this.activeImageIndex = index;
        this.updateActiveThumbnail(index);
    }

    /**
     * Update active state on thumbnails
     */
    updateActiveThumbnail(index) {
        const thumbnails = this.slider.querySelectorAll('[slot="thumbs"] > div');

        thumbnails.forEach((thumb, i) => {
            if (i === index) {
                thumb.classList.add('thumb-active');
            } else {
                thumb.classList.remove('thumb-active');
            }
        });
    }

    /**
     * Bind variant option changes to update main image
     */
    bindVariantChanges() {
        const productOptions = document.querySelector('salla-product-options');

        if (!productOptions) return;

        // Listen to Salla's option change event
        salla.product.event.onOptionsChanged((response) => {
            this.handleVariantImageChange(response);
        });

        // Also listen to direct option clicks for colors/images
        document.querySelectorAll('.s-product-options-option input[type="radio"]').forEach(input => {
            input.addEventListener('change', (e) => {
                const optionValue = e.target.closest('.s-product-options-option-item');
                if (optionValue) {
                    const imageId = optionValue.dataset.imageId;
                    if (imageId) {
                        this.switchToImageById(imageId);
                    }
                }
            });
        });
    }

    /**
     * Handle variant image switching based on Salla response
     */
    handleVariantImageChange(response) {
        if (response?.data?.image) {
            const imageUrl = response.data.image;
            this.switchToImageByUrl(imageUrl);
        }
    }

    /**
     * Switch to image by image ID
     */
    switchToImageById(imageId) {
        const images = this.slider.querySelectorAll('[slot="items"] a[data-img-id]');

        images.forEach((img, index) => {
            if (img.dataset.imgId === imageId) {
                this.goToSlide(index);
            }
        });
    }

    /**
     * Switch to image by URL (for variant changes)
     */
    switchToImageByUrl(imageUrl) {
        const images = this.slider.querySelectorAll('[slot="items"] img');

        images.forEach((img, index) => {
            if (img.src === imageUrl || img.dataset.src === imageUrl) {
                this.goToSlide(index);
            }
        });
    }

    /**
     * Keyboard navigation support
     */
    bindKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (!this.slider) return;

            if (e.key === 'ArrowLeft') {
                this.navigatePrevious();
            } else if (e.key === 'ArrowRight') {
                this.navigateNext();
            }
        });
    }

    navigatePrevious() {
        const totalSlides = this.slider.querySelectorAll('[slot="items"] > *').length;
        const newIndex = this.activeImageIndex === 0 ? totalSlides - 1 : this.activeImageIndex - 1;
        this.goToSlide(newIndex);
    }

    navigateNext() {
        const totalSlides = this.slider.querySelectorAll('[slot="items"] > *').length;
        const newIndex = this.activeImageIndex === totalSlides - 1 ? 0 : this.activeImageIndex + 1;
        this.goToSlide(newIndex);
    }

    /**
     * Preload images for better performance
     */
    preloadImages() {
        const images = this.slider.querySelectorAll('[slot="items"] img[data-src]');

        images.forEach(img => {
            const tempImg = new Image();
            tempImg.src = img.dataset.src;
        });
    }
}
