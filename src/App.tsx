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
  MasalaRecord,
  OrganizationProfile,
  Registration,
  RegistrationStatus,
  ResultRecord,
  RoundtableDiscipline,
  RoundtableEntry,
  SyllabusItem,
} from './lib/models';
import { VERIFIED_MASAIL } from './lib/tauzeehData';
import { Header, type ActivePage } from './components/Header';
import { MarqueeBar } from './components/MarqueeBar';
import { HeroSection } from './components/HeroSection';
import { DisciplinePageSection } from './components/DisciplinePageSection';
import { SyllabusSection, type SyllabusFilter } from './components/SyllabusSection';
import { TauzeehSection } from './components/TauzeehSection';
import { ResultsSection } from './components/ResultsSection';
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
  MasalaEditorModal,
  ProfileEditorModal,
  ResultEditorModal,
  SyllabusEditorModal,
  type AnnouncementFormValues,
  type ClassFormValues,
  type LineupFormValues,
  type MasalaFormValues,
  type ProfileFormValues,
  type ResultFormValues,
  type SyllabusFormValues,
} from './components/EditorModals';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [syllabusFilter, setSyllabusFilter] = useState<SyllabusFilter>('All');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [classes, setClasses] = useState<ClassSession[]>([]);
  const [syllabusItems, setSyllabusItems] = useState<SyllabusItem[]>([]);
  const [masail, setMasail] = useState<MasalaRecord[]>([]);
  const [results, setResults] = useState<ResultRecord[]>([]);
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

  const [syllabusModalOpen, setSyllabusModalOpen] = useState(false);
  const [editingSyllabus, setEditingSyllabus] = useState<SyllabusItem | null>(null);

  const [masalaModalOpen, setMasalaModalOpen] = useState(false);
  const [editingMasala, setEditingMasala] = useState<MasalaRecord | null>(null);
  const [masalaPresetChapter, setMasalaPresetChapter] = useState<string | undefined>(
    undefined
  );
  const [masalaPresetTitle, setMasalaPresetTitle] = useState<string | undefined>(
    undefined
  );

  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [editingResult, setEditingResult] = useState<ResultRecord | null>(null);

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
      const [
        classesSnap,
        syllabusSnap,
        masailSnap,
        resultsSnap,
        lineupSnap,
        announcementsSnap,
        profileSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'classes'), limit(50))),
        getDocs(query(collection(db, 'syllabus'), limit(60))),
        getDocs(query(collection(db, 'masail'), limit(200))),
        getDocs(query(collection(db, 'results'), limit(100))),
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
      setSyllabusItems(
        syllabusSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SyllabusItem, 'id'>),
        }))
      );
      setMasail(
        masailSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MasalaRecord, 'id'>),
        }))
      );
      setResults(
        resultsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ResultRecord, 'id'>),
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

  // Syllabus mutations
  const handleSaveSyllabus = async (
    values: SyllabusFormValues,
    existingId?: string
  ) => {
    if (!user) throw new Error('Sign in required.');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'syllabus', existingId), {
          ...values,
          updatedAt: serverTimestamp(),
        });
        showNotice('Syllabus item updated.');
      } else {
        await addDoc(collection(db, 'syllabus'), {
          ...values,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showNotice('Syllabus item published.');
      }
      await loadPublicData();
    } catch (error) {
      handleFirestoreError(
        error,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        existingId ? `syllabus/${existingId}` : 'syllabus'
      );
    }
  };

  const handleDeleteSyllabus = async (item: SyllabusItem) => {
    try {
      await deleteDoc(doc(db, 'syllabus', item.id));
      await loadPublicData();
      showNotice('Syllabus item removed.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `syllabus/${item.id}`);
      } catch {
        reportError(error, 'Could not remove syllabus item.');
      }
    }
  };

  // Result mutations
  const handleSaveResult = async (values: ResultFormValues, existingId?: string) => {
    if (!user) throw new Error('Sign in required.');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'results', existingId), {
          ...values,
          updatedAt: serverTimestamp(),
        });
        showNotice('Result updated.');
      } else {
        await addDoc(collection(db, 'results'), {
          ...values,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showNotice('Result published.');
      }
      await loadPublicData();
    } catch (error) {
      handleFirestoreError(
        error,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        existingId ? `results/${existingId}` : 'results'
      );
    }
  };

  const handleDeleteResult = async (item: ResultRecord) => {
    try {
      await deleteDoc(doc(db, 'results', item.id));
      await loadPublicData();
      showNotice('Result removed.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `results/${item.id}`);
      } catch {
        reportError(error, 'Could not remove result.');
      }
    }
  };

  // Masala mutations
  const handleSaveMasala = async (values: MasalaFormValues, existingId?: string) => {
    if (!user) throw new Error('Sign in required.');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'masail', existingId), {
          ...values,
          updatedAt: serverTimestamp(),
        });
        showNotice('Masala updated.');
      } else {
        await addDoc(collection(db, 'masail'), {
          ...values,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showNotice('Masala published.');
      }
      await loadPublicData();
    } catch (error) {
      handleFirestoreError(
        error,
        existingId ? OperationType.UPDATE : OperationType.CREATE,
        existingId ? `masail/${existingId}` : 'masail'
      );
    }
  };

  const handleDeleteMasala = async (item: MasalaRecord) => {
    try {
      await deleteDoc(doc(db, 'masail', item.id));
      await loadPublicData();
      showNotice('Masala removed.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `masail/${item.id}`);
      } catch {
        reportError(error, 'Could not remove masala.');
      }
    }
  };

  const nextOrderNumber =
    lineup.length === 0
      ? 1
      : Math.max(...lineup.map((item) => item.orderNumber || 0)) + 1;

  const nextSyllabusOrder =
    syllabusItems.length === 0
      ? 1
      : Math.max(...syllabusItems.map((item) => item.orderNumber || 0)) + 1;

  const nextMasalaNumber =
    masail.length === 0
      ? VERIFIED_MASAIL.length + 1
      : Math.max(
          VERIFIED_MASAIL.length,
          ...masail.map((item) => item.masalaNumber || 0)
        ) + 1;

  const nextResultOrder =
    results.length === 0
      ? 1
      : Math.max(...results.map((item) => item.rankOrder || 0)) + 1;

  const handleNavigate = useCallback((page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectSyllabus = useCallback((filter: SyllabusFilter) => {
    setSyllabusFilter(filter);
    setActivePage('syllabus');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#0B2A1E] text-[#F4F1EA] flex flex-col">
      <Header
        activePage={activePage}
        activeSyllabusFilter={syllabusFilter}
        onNavigate={handleNavigate}
        onSelectSyllabus={handleSelectSyllabus}
      />
      <MarqueeBar />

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

      <main className="flex-1 flex flex-col">
        {activePage === 'home' && (
          <HeroSection
            profile={profile}
            classCount={classes.length}
            lineupCount={lineup.length}
            announcementCount={announcements.length}
            loading={publicLoading}
            onViewClasses={() => handleNavigate('classes')}
          />
        )}

        {activePage === 'qirat' && (
          <DisciplinePageSection
            discipline="Qirat"
            classes={classes}
            lineup={lineup}
            syllabusItems={syllabusItems}
            results={results}
            loading={publicLoading}
            onViewSyllabus={() => handleSelectSyllabus('Qirat')}
          />
        )}

        {activePage === 'manqabat' && (
          <DisciplinePageSection
            discipline="Manqabat"
            classes={classes}
            lineup={lineup}
            syllabusItems={syllabusItems}
            results={results}
            loading={publicLoading}
            onViewSyllabus={() => handleSelectSyllabus('Manqabat')}
          />
        )}

        {activePage === 'syllabus' && (
          <SyllabusSection
            items={syllabusItems}
            filter={syllabusFilter}
            onFilterChange={setSyllabusFilter}
            loading={publicLoading}
            isAdmin={isAdmin}
            onAddSyllabus={() => {
              setEditingSyllabus(null);
              setSyllabusModalOpen(true);
            }}
            onEditSyllabus={(item) => {
              setEditingSyllabus(item);
              setSyllabusModalOpen(true);
            }}
            onDeleteSyllabus={handleDeleteSyllabus}
          />
        )}

        {activePage === 'tauzeeh' && (
          <TauzeehSection
            masail={masail}
            loading={publicLoading}
            isAdmin={isAdmin}
            onAddMasala={(presetChapter, presetTitle) => {
              setEditingMasala(null);
              setMasalaPresetChapter(presetChapter);
              setMasalaPresetTitle(presetTitle);
              setMasalaModalOpen(true);
            }}
            onEditMasala={(item) => {
              setEditingMasala(item);
              setMasalaPresetChapter(undefined);
              setMasalaPresetTitle(undefined);
              setMasalaModalOpen(true);
            }}
            onDeleteMasala={handleDeleteMasala}
          />
        )}

        {activePage === 'results' && (
          <ResultsSection
            results={results}
            loading={publicLoading}
            isAdmin={isAdmin}
            onAddResult={() => {
              setEditingResult(null);
              setResultModalOpen(true);
            }}
            onEditResult={(item) => {
              setEditingResult(item);
              setResultModalOpen(true);
            }}
            onDeleteResult={handleDeleteResult}
          />
        )}

        {activePage === 'classes' && (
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
        )}

        {activePage === 'notices' && (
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
        )}

        {activePage === 'portal' && (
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
            onAddSyllabus={() => {
              setEditingSyllabus(null);
              setSyllabusModalOpen(true);
            }}
            onAddMasala={() => {
              setEditingMasala(null);
              setMasalaPresetChapter(undefined);
              setMasalaPresetTitle(undefined);
              setMasalaModalOpen(true);
            }}
            onAddResult={() => {
              setEditingResult(null);
              setResultModalOpen(true);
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
        )}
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

      <SyllabusEditorModal
        open={syllabusModalOpen}
        editing={editingSyllabus}
        nextOrderNumber={nextSyllabusOrder}
        onClose={() => {
          setSyllabusModalOpen(false);
          setEditingSyllabus(null);
        }}
        onSave={handleSaveSyllabus}
      />

      <ResultEditorModal
        open={resultModalOpen}
        editing={editingResult}
        nextRankOrder={nextResultOrder}
        onClose={() => {
          setResultModalOpen(false);
          setEditingResult(null);
        }}
        onSave={handleSaveResult}
      />

      <MasalaEditorModal
        open={masalaModalOpen}
        editing={editingMasala}
        presetChapter={masalaPresetChapter}
        presetTitle={masalaPresetTitle}
        nextMasalaNumber={nextMasalaNumber}
        onClose={() => {
          setMasalaModalOpen(false);
          setEditingMasala(null);
          setMasalaPresetChapter(undefined);
          setMasalaPresetTitle(undefined);
        }}
        onSave={handleSaveMasala}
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
