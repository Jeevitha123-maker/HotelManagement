import multer from "multer";
import path from "path";

const storage=multer.diskStorage({
    destination: (req,file,cb)=>{
        cb(null,"uploads/");
    },
    filename:(req,file,cb)=>{
        const uniqueName=Date.now()+"-"+file.originalname;
        cb(null,uniqueName);
    }
});

const fileFilter=(req,file,cb)=>{
    const allowedTypes=["image/jpeg","image/png","image/webp"];
    if(allowedTypes.includes(file.mimetype)){
        cb(null,true);
    }else{
        cb(new Error("Only JPG, PNG and WEBP images are allowed!"),false);
    }

    };

export const upload=multer({ storage:storage, fileFilter:fileFilter ,limits:{fileSize:1024*1024*5}}); 