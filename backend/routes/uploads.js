const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')

const uploadDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir)

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, unique + '-' + file.originalname)
  }
})

const upload = multer({ storage })

// Local upload (multipart)
router.post('/', upload.array('files'), (req, res) => {
  const files = (req.files || []).map(f => ({ url: `/uploads/${path.basename(f.path)}`, filename: f.originalname }))
  res.json({ success: true, files })
})

// Signed URL (S3) option: requires AWS_S3_BUCKET, AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
router.post('/sign', async (req, res) => {
  const { filename, contentType } = req.body || {}
  if (!filename || !contentType) return res.status(400).json({ success: false, error: 'filename and contentType required' })
  try {
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
    const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
    const bucket = process.env.AWS_S3_BUCKET
    if (!bucket) return res.status(400).json({ success: false, error: 'S3 not configured' })
    const key = `uploads/${Date.now()}-${filename}`
    const client = new S3Client({ region: process.env.AWS_REGION })
    const command = new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType })
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 900 })
    const fileUrl = `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
    res.json({ success: true, uploadUrl, fileUrl })
  } catch (error) {
    console.error('Sign URL error', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

module.exports = router
