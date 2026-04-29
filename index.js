const express = require("express");
const multer = require("multer");
const { exiftool } = require("exiftool-vendored");
const fs = require("fs");

const app = express();

// 🔥 carpeta temporal (IMPORTANTE: controlada)
const upload = multer({ dest: "uploads/" });

// endpoint
app.post("/exif", upload.single("file"), async (req, res) => {
  try {

    const filePath = req.file.path;

    const data = await exiftool.read(filePath);

    let fechaRaw =
      data.DateTimeOriginal ||
      data.CreateDate ||
      data.ModifyDate ||
      null;

    // 🔥 convertir a string limpio
    let fecha = null;

    if (fechaRaw && fechaRaw.toDate) {
      // convierte correctamente respetando zona
      const dateObj = fechaRaw.toDate();

      // formato ISO con timezone
      fecha = dateObj.toISOString();
    }

    // 🧹 borrar archivo temporal
    fs.unlinkSync(filePath);

    res.json({
      success: true,
      fecha: fecha
    });

  } catch (error) {

    console.error(error);

    res.json({
      success: false,
      error: error.toString()
    });
  }
});

// puerto
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("🚀 API EXIF corriendo en puerto " + PORT);
});