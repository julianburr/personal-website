# julianburr.me

Personal website

## Image thumbnails

`pnpm build` generates missing thumbnails for the travel images in `content/around-the-world` and blog and talk covers in `content/my-work` before building the site. To run it separately, use `pnpm generate:thumbnails`. The sizes are configured in `src/utils/thumbnailSizes.mjs`. After generating the current sizes, it deletes outdated `_thumb-WxH` objects under `around-the-world/` and in other directories containing referenced images. Originals and current-size thumbnails are left untouched. The first run may take a while; subsequent runs only process missing thumbnails.

The build requires Google Cloud credentials with permission to list, read, create and delete objects in the referenced Cloud Storage buckets. Locally, application default credentials can be set up with `gcloud auth application-default login`. For Vercel, set `GOOGLE_CLOUD_CREDENTIALS` to the complete JSON contents of a service account key in each deployment environment. The bucket must also allow public reads of the generated objects for the website to display them. The build fails if thumbnails cannot be checked or created.
