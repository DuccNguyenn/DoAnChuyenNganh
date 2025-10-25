import { diskStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';

export const storageConfig = (folder: string) =>
  diskStorage({
    destination: (req, file, cb) => {
      const uploadPath = path.join(process.cwd(), 'uploads', folder);
      console.log('Destination path:', uploadPath);
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
        console.log('Created directory:', uploadPath);
      }
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueName = `${Date.now()}${ext}`; // Đảm bảo tên file khớp với URL
      console.log('Generated filename:', uniqueName);
      cb(null, uniqueName);
    },
  });