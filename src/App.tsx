import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  checkIsAdmin,
  db,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import type {
  Announcement,
  ClassSession,
  OrganizationProfile,
  Registration,
  RegistrationStatus,
  RoundtableDiscipline,
  RoundtableEntry,
} from './lib/models';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { RoundtableShowcase } from './components/RoundtableShowcase';
import { ClassScheduleSection } from './components/ClassScheduleSection';
import { AnnouncementsSection } from './components/AnnouncementsSection';
import { AdminPortalSection } from './components/AdminPortalSection';
import { Footer } from './components/Footer';
import {
  RegistrationModal,
  type RegistrationFormValues,
} from './components/RegistrationModal';
import {
  AnnouncementEditorModal,
  ClassEditorModal,
  LineupEditorModal,
  ProfileEditorModal,
  type AnnouncementFormValues,
  type ClassFormValues,
  type LineupFormValues,
  type ProfileFormValues,
} from './components/EditorModals';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [classes, setClasses] = useState<ClassSession[]>([]);
  const [lineup, setLineup] = useState<RoundtableEntry[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [profile, setProfile] = useState<OrganizationProfile | null>(null);
  const [publicLoading, setPublicLoading] = useState(true);

  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);

  const [bannerError, setBannerError] = useState('');
  const [bannerNotice, setBannerNotice] = useState('');

  // Modal states
  const [regModalOpen, setRegModalOpen] = useState(false);
  const [presetDiscipline, setPresetDiscipline] = useState<
    RoundtableDiscipline | undefined
  >(undefined);

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassSession | null>(null);

  const [lineupModalOpen, setLineupModalOpen] = useState(false);
  const [editingLineup, setEditingLineup] = useState<RoundtableEntry | null>(null);
  const [lineupPreset, setLineupPreset] = useState<Partial<LineupFormValues> | null>(
    null
  );

  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(
    null
  );

  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const showNotice = useCallback((message: string) => {
    setBannerNotice(message);
    setBannerError('');
    window.setTimeout(() => {
      setBannerNotice((prev) => (prev === message ? '' : prev));
    }, 4500);
  }, []);

  const reportError = useCallback((err: unknown, fallback: string) => {
    if (isQuotaExceededError(err)) {
      setBannerError(
        'Daily database usage limit reached. Please try again after midnight Pacific time.'
      );
      return;
    }
    setBannerError(fallback);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      const admin = await checkIsAdmin(currentUser);
      setIsAdmin(admin);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public collections (one-time bounded queries)
  const loadPublicData = useCallback(async () => {
    setPublicLoading(true);
    try {
      const [classesSnap, lineupSnap, announcementsSnap, profileSnap] =
        await Promise.all([
          getDocs(query(collection(db, 'classes'), limit(50))),
          getDocs(query(collection(db, 'public_lineup'), limit(100))),
          getDocs(
            query(
              collection(db, 'announcements'),
              orderBy('createdAt', 'desc'),
              limit(40)
            )
          ),
          getDoc(doc(db, 'settings', 'organization')),
        ]);

      setClasses(
        classesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClassSession, 'id'>),
        }))
      );
      setLineup(
        lineupSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RoundtableEntry, 'id'>),
        }))
      );
      setAnnouncements(
        announcementsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Announcement, 'id'>),
        }))
      );
      setProfile(
        profileSnap.exists() ? (profileSnap.data() as OrganizationProfile) : null
      );
    } catch (error) {
      if (isQuotaExceededError(error)) {
        reportError(error, 'Could not load records.');
      } else {
        try {
          handleFirestoreError(error, OperationType.LIST, 'public collections');
        } catch {
          reportError(error, 'Unable to load published records right now.');
        }
      }
    } finally {
      setPublicLoading(false);
    }
  }, [reportError]);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  // Load private registrations scoped strictly by role
  const loadRegistrations = useCallback(
    async (activeUser: User | null, admin: boolean) => {
      if (!activeUser) {
        setRegistrations([]);
        return;
      }
      setRegistrationsLoading(true);
      try {
        const q = admin
          ? query(
              collection(db, 'registrations'),
              orderBy('createdAt', 'desc'),
              limit(100)
            )
          : query(
              collection(db, 'registrations'),
              where('ownerUid', '==', activeUser.uid),
              limit(50)
            );
        const snap = await getDocs(q);
        setRegistrations(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Registration, 'id'>),
          }))
        );
      } catch (error) {
        if (isQuotaExceededError(error)) {
          reportError(error, 'Unable to load registrations.');
        } else {
          try {
            handleFirestoreError(error, OperationType.LIST, 'registrations');
          } catch {
            reportError(error, 'Unable to load registrations for this account.');
          }
        }
      } finally {
        setRegistrationsLoading(false);
      }
    },
    [reportError]
  );

  useEffect(() => {
    if (!authReady) return;
    void loadRegistrations(user, isAdmin);
  }, [authReady, user, isAdmin, loadRegistrations]);

  // Auth handlers
  const handleSignIn = async () => {
    setBannerError('');
    await signInWithGoogle();
  };

  const handleSignOut = async () => {
    setBannerError('');
    await signOutUser();
    setRegistrations([]);
    showNotice('Signed out successfully.');
  };

  const handleOpenRegister = (discipline?: RoundtableDiscipline) => {
    setPresetDiscipline(discipline);
    setRegModalOpen(true);
  };

  // Registration mutations
  const handleSubmitRegistration = async (values: RegistrationFormValues) => {
    if (!user) throw new Error('Please sign in first.');
    try {
      await addDoc(collection(db, 'registrations'), {
        ownerUid: user.uid,
        participantName: values.participantName,
        discipline: values.discipline,
        ageGroup: values.ageGroup,
        pieceTitle: values.pieceTitle,
        guardianName: values.guardianName,
        contactPhone: values.contactPhone,
        contactEmail: values.contactEmail,
        notes: values.notes,
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await loadRegistrations(user, isAdmin);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'registrations');
    }
  };

  const handleWithdrawRegistration = async (reg: Registration) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'registrations', reg.id), {
        status: 'Withdrawn',
        updatedAt: serverTimestamp(),
      });
      await loadRegistrations(user, isAdmin);
      showNotice('Registration withdrawn.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `registrations/${reg.id}`);
    }
  };

  const handleUpdateRegistrationStatus = async (
    reg: Registration,
    status: RegistrationStatus
  ) => {
    try {
      await updateDoc(doc(db, 'registrations', reg.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      await loadRegistrations(user, isAdmin);
      showNotice(`Registration marked as ${status}.`);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `registrations/${reg.id}`);
      } catch {
        reportError(error, 'Could not update registration status.');
      }
    }
  };

  const handleDeleteRegistration = async (reg: Registration) => {
    try {
      await deleteDoc(doc(db, 'registrations', reg.id));
      await loadRegistrations(user, isAdmin);
      showNotice('Registration removed.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `registrations/${reg.id}`);
      } catch {
        reportError(error, 'Could not delete registration.');
      }
    }
  };

  // Class mutations
  const handleSaveClass = async (values: ClassFormValues, existingId?: string) => {
    if (!user) throw new Error('Sign in required.');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'classes', existingId), {
          ...values,
          updatedAt: serverTimestamp(),
        });
        showNotice('Class session updated.');
      } else {
        await addDoc(collection(db, 'classes'), {
          ...values,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showNotice('Class session published.');
      }
      await loadPublicData();
    } catch (error) {
      handleFirestoreError(
        error,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        existingId ? `classes/${existingId}` : 'classes'
      );
    }
  };

  const handleDeleteClass = async (item: ClassSession) => {
    try {
      await deleteDoc(doc(db, 'classes', item.id));
      await loadPublicData();
      showNotice('Class session removed.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `classes/${item.id}`);
      } catch {
        reportError(error, 'Could not delete class session.');
      }
    }
  };

  // Public Roundtable Lineup mutations
  const handleSaveLineup = async (values: LineupFormValues, existingId?: string) => {
    if (!user) throw new Error('Sign in required.');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'public_lineup', existingId), {
          ...values,
          updatedAt: serverTimestamp(),
        });
        showNotice('Roundtable lineup entry updated.');
      } else {
        await addDoc(collection(db, 'public_lineup'), {
          ...values,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showNotice('Roundtable lineup entry published.');
      }
      await loadPublicData();
    } catch (error) {
      handleFirestoreError(
        error,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        existingId ? `public_lineup/${existingId}` : 'public_lineup'
      );
    }
  };

  const handleDeleteLineup = async (entry: RoundtableEntry) => {
    try {
      await deleteDoc(doc(db, 'public_lineup', entry.id));
      await loadPublicData();
      showNotice('Roundtable entry removed.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `public_lineup/${entry.id}`);
      } catch {
        reportError(error, 'Could not remove Roundtable entry.');
      }
    }
  };

  const handlePromoteToLineup = (reg: Registration) => {
    setEditingLineup(null);
    setLineupPreset({
      participantLabel: reg.participantName,
      discipline: reg.discipline,
      pieceTitle: reg.pieceTitle,
      sessionLabel: '',
      orderNumber: lineup.length + 1,
      outcome: 'Scheduled',
      notes: '',
    });
    setLineupModalOpen(true);
  };

  // Announcement mutations
  const handleSaveAnnouncement = async (
    values: AnnouncementFormValues,
    existingId?: string
  ) => {
    if (!user) throw new Error('Sign in required.');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'announcements', existingId), {
          ...values,
          updatedAt: serverTimestamp(),
        });
        showNotice('Announcement updated.');
      } else {
        await addDoc(collection(db, 'announcements'), {
          ...values,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showNotice('Announcement posted.');
      }
      await loadPublicData();
    } catch (error) {
      handleFirestoreError(
        error,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        existingId ? `announcements/${existingId}` : 'announcements'
      );
    }
  };

  const handleDeleteAnnouncement = async (item: Announcement) => {
    try {
      await deleteDoc(doc(db, 'announcements', item.id));
      await loadPublicData();
      showNotice('Announcement removed.');
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `announcements/${item.id}`
        );
      } catch {
        reportError(error, 'Could not delete announcement.');
      }
    }
  };

  // Organization Profile mutation
  const handleSaveProfile = async (values: ProfileFormValues) => {
    if (!user) throw new Error('Sign in required.');
    try {
      await setDoc(doc(db, 'settings', 'organization'), {
        ...values,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await loadPublicData();
      showNotice('Management details updated.');
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        'settings/organization'
      );
    }
  };

  const nextOrderNumber =
    lineup.length === 0
      ? 1
      : Math.max(...lineup.map((item) => item.orderNumber || 0)) + 1;

  return (
    <div className="min-h-screen bg-[#0B2A1E] text-[#F4F1EA] flex flex-col">
      <Header />

      {(bannerError || bannerNotice) && (
        <div
          role={bannerError ? 'alert' : 'status'}
          className={`px-5 sm:px-8 py-3 text-sm text-center border-b ${
            bannerError
              ? 'bg-[#3A1916] border-[#F4A59B]/40 text-[#FBD5D0]'
              : 'bg-[#0F3526] border-[#C6A664]/40 text-[#F4F1EA]'
          }`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
            <span>{bannerError || bannerNotice}</span>
            <button
              type="button"
              onClick={() => {
                setBannerError('');
                setBannerNotice('');
              }}
              className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        <HeroSection
          profile={profile}
          classCount={classes.length}
          lineupCount={lineup.length}
          announcementCount={announcements.length}
          loading={publicLoading}
        />

        <RoundtableShowcase
          entries={lineup}
          loading={publicLoading}
          isAdmin={isAdmin}
          onAddEntry={() => {
            setEditingLineup(null);
            setLineupPreset(null);
            setLineupModalOpen(true);
          }}
          onEditEntry={(entry) => {
            setEditingLineup(entry);
            setLineupPreset(null);
            setLineupModalOpen(true);
          }}
          onDeleteEntry={handleDeleteLineup}
        />

        <ClassScheduleSection
          classes={classes}
          loading={publicLoading}
          isAdmin={isAdmin}
          onAddClass={() => {
            setEditingClass(null);
            setClassModalOpen(true);
          }}
          onEditClass={(item) => {
            setEditingClass(item);
            setClassModalOpen(true);
          }}
          onDeleteClass={handleDeleteClass}
        />

        <AnnouncementsSection
          announcements={announcements}
          profile={profile}
          loading={publicLoading}
          isAdmin={isAdmin}
          onAddAnnouncement={() => {
            setEditingAnnouncement(null);
            setAnnouncementModalOpen(true);
          }}
          onEditAnnouncement={(item) => {
            setEditingAnnouncement(item);
            setAnnouncementModalOpen(true);
          }}
          onDeleteAnnouncement={handleDeleteAnnouncement}
          onEditProfile={() => setProfileModalOpen(true)}
        />

        <AdminPortalSection
          user={user}
          authReady={authReady}
          isAdmin={isAdmin}
          registrations={registrations}
          loadingRegistrations={registrationsLoading}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onAddClass={() => {
            setEditingClass(null);
            setClassModalOpen(true);
          }}
          onAddEntry={() => {
            setEditingLineup(null);
            setLineupPreset(null);
            setLineupModalOpen(true);
          }}
          onAddAnnouncement={() => {
            setEditingAnnouncement(null);
            setAnnouncementModalOpen(true);
          }}
          onEditProfile={() => setProfileModalOpen(true)}
          onUpdateRegistrationStatus={handleUpdateRegistrationStatus}
          onDeleteRegistration={handleDeleteRegistration}
          onPromoteToLineup={handlePromoteToLineup}
        />
      </main>

      <Footer />

      <RegistrationModal
        open={regModalOpen}
        onClose={() => setRegModalOpen(false)}
        user={user}
        authReady={authReady}
        presetDiscipline={presetDiscipline}
        registrationStatus={profile?.registrationStatus ?? 'Open'}
        myRegistrations={
          isAdmin
            ? registrations.filter((r) => r.ownerUid === user?.uid)
            : registrations
        }
        onSignIn={handleSignIn}
        onSubmitRegistration={handleSubmitRegistration}
        onWithdrawRegistration={handleWithdrawRegistration}
      />

      <ClassEditorModal
        open={classModalOpen}
        editing={editingClass}
        onClose={() => {
          setClassModalOpen(false);
          setEditingClass(null);
        }}
        onSave={handleSaveClass}
      />

      <LineupEditorModal
        open={lineupModalOpen}
        editing={editingLineup}
        preset={lineupPreset}
        nextOrderNumber={nextOrderNumber}
        onClose={() => {
          setLineupModalOpen(false);
          setEditingLineup(null);
          setLineupPreset(null);
        }}
        onSave={handleSaveLineup}
      />

      <AnnouncementEditorModal
        open={announcementModalOpen}
        editing={editingAnnouncement}
        onClose={() => {
          setAnnouncementModalOpen(false);
          setEditingAnnouncement(null);
        }}
        onSave={handleSaveAnnouncement}
      />

      <ProfileEditorModal
        open={profileModalOpen}
        profile={profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleSaveProfile}
      />
    </div>
  );
}
