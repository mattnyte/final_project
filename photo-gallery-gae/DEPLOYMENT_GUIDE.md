# 🚀 Deployment Guide — Photo Gallery on Google App Engine

## Step 1: Set Up Google Cloud Storage Bucket

1. Go to GCP Console → **Cloud Storage** → **Create Bucket**
2. Name it something unique (e.g., `photo-gallery-yourname`)
3. Set access to **Public** (or set individual object ACLs)
4. After creating, go to **Permissions** → Add `allUsers` with role **Storage Object Viewer**

---

## Step 2: Fill in app.yaml

Open `app.yaml` and replace the placeholder values:

```yaml
env_variables:
  DB_USER: "root"                          # Your Cloud SQL user
  DB_PASS: "1yourPassword!"               # Your Cloud SQL password (from Project 3)
  DB_NAME: "photo_gallery"                # Your database name
  INSTANCE_CONNECTION_NAME: "myproject:us-central1:myinstance"  # From Cloud SQL overview page
  GCS_BUCKET: "photo-gallery-yourname"    # Your bucket name from Step 1
  SESSION_SECRET: "any_random_string"
```

### How to find INSTANCE_CONNECTION_NAME:
- GCP Console → **Cloud SQL** → click your instance → copy **Connection name** field
- Format: `project-id:region:instance-name`

---

## Step 3: Enable Required APIs

In GCP Console → **APIs & Services** → Enable:
- ✅ Cloud SQL Admin API
- ✅ Cloud Storage API
- ✅ App Engine API

---

## Step 4: Install Google Cloud SDK (if not installed)

Download from: https://cloud.google.com/sdk/docs/install

Then run:
```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

---

## Step 5: Replace Files in Your Project

Replace these files in your `photo_gallery_node` folder with the ones provided:
- `app.yaml` → **new file** (add to root)
- `db.js` → **replace**
- `server.js` → **replace**
- `routes/photos.js` → **replace**
- `package.json` → **replace**
- `public/app.js` → **replace**

Keep these unchanged:
- `routes/auth.js` ✅
- `public/index.html` ✅
- `public/style.css` ✅

---

## Step 6: Deploy to App Engine

Open terminal in your project folder and run:

```bash
# Install dependencies
npm install

# Deploy
gcloud app deploy

# Open in browser
gcloud app browse
```

When prompted "Do you want to continue?", type `Y`.

Deployment takes about 2-3 minutes.

---

## Step 7: Verify Everything Works

Test these features on your live URL:
- [ ] Register a new user
- [ ] Login
- [ ] Upload 10 photos
- [ ] Search photos by filename
- [ ] Download a photo

---

## Troubleshooting

| Problem | Fix |
|---|---|
| DB connection failed | Check `INSTANCE_CONNECTION_NAME` in app.yaml |
| Photo upload fails | Check GCS bucket is public and name matches app.yaml |
| App won't start | Run `gcloud app logs tail -s default` to see errors |
| 403 on images | Go to GCS bucket → Permissions → Add allUsers as Storage Object Viewer |

---

## Your App URL
After deployment:
```
https://YOUR_PROJECT_ID.REGION.r.appspot.com
```
