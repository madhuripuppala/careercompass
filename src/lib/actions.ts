
'use server';

import { z } from 'zod';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin';
import { getStorage } from 'firebase-admin/storage';
import { revalidatePath } from 'next/cache';

// --- Upload Milestone Media Action ---

const uploadMediaSchema = z.object({
    userId: z.string(),
    file: z.instanceof(File),
});

type UploadMediaState = {
    error: string | null;
    publicUrl: string | null;
}

export async function uploadMilestoneMediaAction(formData: FormData): Promise<UploadMediaState> {
    if (!adminApp) {
        console.warn('Firebase Admin SDK not initialized. Skipping file upload.');
        return { error: 'File upload is not configured on the server.', publicUrl: null };
    }

    const validatedFields = uploadMediaSchema.safeParse({
        userId: formData.get('userId'),
        file: formData.get('file'),
    });
    
    if (!validatedFields.success) {
        return { error: 'Invalid file or user data.', publicUrl: null };
    }

    const { userId, file } = validatedFields.data;
    const storage = getStorage(adminApp);
    
    try {
        const filePath = `images/${userId}/${Date.now()}-${file.name}`;
        const fileRef = storage.bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET).file(filePath);
        
        const fileBuffer = Buffer.from(await file.arrayBuffer());

        await fileRef.save(fileBuffer, {
            metadata: { contentType: file.type },
        });
        await fileRef.makePublic();
        
        revalidatePath('/'); // Revalidate the feed page
        return { error: null, publicUrl: fileRef.publicUrl() };
    } catch (e: any) {
        console.error("Error uploading file:", e);
        return { error: `Failed to upload file: ${e.message}`, publicUrl: null };
    }
}
