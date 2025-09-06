
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Experience } from '@/lib/types';
import { useParams } from 'next/navigation';
import AddExperienceForm from '@/components/provider/add-experience-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/hooks/use-i18n';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

export default function EditExperiencePage() {
    const { id } = useParams();
    const { t } = useI18n();
    const { user } = useAuth();
    const [experience, setExperience] = useState<Experience | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

     useEffect(() => {
        if (!id) return;

        const fetchExperience = async () => {
            try {
                const docRef = doc(db, 'experiences', id as string);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (data.providerId !== user?.uid) {
                         setError("You don't have permission to edit this experience.");
                         return;
                    }
                    setExperience({ id: docSnap.id, ...data } as Experience);
                } else {
                     setError("Experience not found.");
                }
            } catch (err) {
                 setError("Failed to fetch experience data.");
                 console.error(err);
            } finally {
                setLoading(false);
            }
        };

        if (user) { // Ensure user is loaded before fetching
            fetchExperience();
        }
    }, [id, user]);

    if (loading) {
        return (
             <div className="container mx-auto px-4 py-8">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/2" />
                        <Skeleton className="h-4 w-3/4" />
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (error) {
        return (
             <div className="container mx-auto px-4 py-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Error</CardTitle>
                        <CardDescription>{error}</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
             <Card>
                <CardHeader>
                <CardTitle>Edit Experience</CardTitle>
                <CardDescription>Update the details for your experience below.</CardDescription>
                </CardHeader>
                <CardContent>
                    <AddExperienceForm experience={experience} />
                </CardContent>
            </Card>
        </div>
    )
}
