import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";

const uploadDirectory = path.resolve(
  process.cwd(),
  "uploads"
);

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

const storage = multer.diskStorage({
  destination: (
    _req,
    _file,
    callback
  ) => {
    callback(
      null,
      uploadDirectory
    );
  },

  filename: (
    _req,
    file,
    callback
  ) => {
    const uniqueName =
      `${crypto.randomUUID()}.pdf`;

    callback(
      null,
      uniqueName
    );
  },
});

const fileFilter:
  multer.Options["fileFilter"] = (
  _req,
  file,
  callback
) => {
  const extension =
    path.extname(
      file.originalname
    ).toLowerCase();

  const isPdf =
    file.mimetype ===
      "application/pdf" &&
    extension === ".pdf";

  if (!isPdf) {
    callback(
      new Error(
        "Only PDF files are allowed."
      )
    );

    return;
  }

  callback(null, true);
};

export const uploadPdf =
  multer({
    storage,
    fileFilter,
    limits: {
      fileSize:
        10 * 1024 * 1024,
    },
  });