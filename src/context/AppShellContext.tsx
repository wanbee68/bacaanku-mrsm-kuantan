import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ACADEMIC_YEAR } from '../constants/classes';
import { getThemeNameBySequence } from '../constants/dskpThemes';
import { MAX_RECORDS_PER_SEMESTER } from '../constants/readingSources';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { recordService } from '../services/recordService';
import type {
  AttachmentType,
  BookCoverIdentity,
  ProfileRow,
  SemesterNumber,
  SessionAttachmentItem,
  SessionReadingRecord,
  UserRoleCode,
} from '../types/database';

function createEmptyRecord(sequenceNo: number): SessionReadingRecord {
  return {
    sequenceNo,
    readingDate: '',
    themeSequenceNo: '',
    themeNameSnapshot: '',
    materialTitle: '',
    sourceType: '',
    sourceOther: '',
    synopsis: '',
    status: 'draft',
    submittedAt: null,
    focuses: [
      { focusNumber: 1, focusTitle: '', items: ['', '', '', '', ''] },
      { focusNumber: 2, focusTitle: '', items: ['', '', '', '', ''] },
    ],
    vocabularies: [
      { itemNumber: 1, wordOrPhrase: '', meaning: '' },
      { itemNumber: 2, wordOrPhrase: '', meaning: '' },
      { itemNumber: 3, wordOrPhrase: '', meaning: '' },
      { itemNumber: 4, wordOrPhrase: '', meaning: '' },
      { itemNumber: 5, wordOrPhrase: '', meaning: '' },
    ],
    attachments: [],
    reviews: [],
  };
}

function createInitialSemesterRecords(): Record<number, SessionReadingRecord> {
  const map: Record<number, SessionReadingRecord> = {};
  for (let i = 1; i <= MAX_RECORDS_PER_SEMESTER; i += 1) {
    map[i] = createEmptyRecord(i);
  }
  return map;
}

interface AppShellContextValue {
  /** Profil autentikasi sebenar daripada Supabase Auth + `profiles` (apabila disambungkan) */
  authProfile: ProfileRow | null;
  authLoading: boolean;
  refreshAuthProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  /** Peranan navigasi (mengikut `authProfile.role` apabila login, atau mod semakan bila belum login) */
  previewRole: UserRoleCode;
  setPreviewRole: (role: UserRoleCode) => void;
  activeSemester: SemesterNumber;
  setActiveSemester: (semester: SemesterNumber) => void;
  activeBookId: string | null;
  activeAcademicYearId: string | null;
  activeSemesterId: string | null;
  themeIdBySequence: Record<number, string>;
  reloadSemesterRecords: () => Promise<void>;
  coverIdentity: BookCoverIdentity;
  updateCoverIdentity: (patch: Partial<BookCoverIdentity>) => void;
  recordsBySemester: Record<SemesterNumber, Record<number, SessionReadingRecord>>;
  getRecord: (sequenceNo: number) => SessionReadingRecord;
  updateRecord: (
    sequenceNo: number,
    updater: (prev: SessionReadingRecord) => SessionReadingRecord
  ) => void;
  addSessionAttachments: (
    sequenceNo: number,
    files: File[],
    defaultAttachmentType: AttachmentType
  ) => void;
  updateAttachmentMeta: (
    sequenceNo: number,
    attachmentId: string,
    patch: Partial<Pick<SessionAttachmentItem, 'attachmentType'>>
  ) => void;
  reorderAttachment: (
    sequenceNo: number,
    attachmentId: string,
    direction: 'up' | 'down'
  ) => void;
  removeAttachment: (sequenceNo: number, attachmentId: string) => void;
  replaceAttachmentFile: (
    sequenceNo: number,
    attachmentId: string,
    newFile: File
  ) => void;
  filledRecordCount: number;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

/**
 * Pengurusan konteks sesi aplikasi & autentikasi Supabase.
 * PENTING: Tiada localStorage digunakan sebagai pengganti pangkalan data.
 */
export function AppShellProvider({ children }: { children: React.ReactNode }) {
  const [authProfile, setAuthProfile] = useState<ProfileRow | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [previewRole, setPreviewRole] = useState<UserRoleCode>('student');
  const [activeSemester, setActiveSemester] = useState<SemesterNumber>(1);
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [activeAcademicYearId, setActiveAcademicYearId] = useState<string | null>(null);
  const [activeSemesterId, setActiveSemesterId] = useState<string | null>(null);
  const [themeIdBySequence, setThemeIdBySequence] = useState<Record<number, string>>({});
  const [coverIdentity, setCoverIdentity] = useState<BookCoverIdentity>({
    fullName: '',
    nickname: '',
    formLevel: '',
    className: '',
    semesterNumber: 1,
    academicYear: DEFAULT_ACADEMIC_YEAR,
  });

  const [recordsBySemester, setRecordsBySemester] = useState<
    Record<SemesterNumber, Record<number, SessionReadingRecord>>
  >(() => ({
    1: createInitialSemesterRecords(),
    2: createInitialSemesterRecords(),
  }));

  const objectUrlsRef = useRef<Set<string>>(new Set());

  const loadAuthenticatedProfile = async () => {
    if (!supabase) {
      setAuthProfile(null);
      setAuthLoading(false);
      return;
    }

    setAuthLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setAuthProfile(null);
        setCoverIdentity((prev) => ({
          ...prev,
          fullName: '',
          nickname: '',
          className: '',
          formLevel: '',
        }));
        return;
      }

      const { data: profileRow } = await supabase
        .from('profiles')
        .select('*, classes(name)')
        .eq('id', user.id)
        .maybeSingle<ProfileRow & { classes?: { name?: string } | null }>();

      if (profileRow) {
        if (profileRow.account_status !== 'active') {
          await supabase.auth.signOut();
          setAuthProfile(null);
          return;
        }
        setAuthProfile(profileRow);
        setPreviewRole(profileRow.role);
        if (profileRow.role === 'student') {
          setCoverIdentity((prev) => ({
            ...prev,
            fullName: profileRow.full_name,
            nickname: profileRow.username,
            className: profileRow.classes?.name ?? '',
            formLevel: profileRow.form_level
              ? `Tingkatan ${profileRow.form_level}`
              : '',
          }));
        } else {
          setCoverIdentity((prev) => ({
            ...prev,
            fullName: '',
            nickname: '',
            className: '',
            formLevel: '',
          }));
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  useEffect(() => {
    void loadAuthenticatedProfile();

    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void loadAuthenticatedProfile();
    });

    return () => subscription.unsubscribe();
  }, []);

  const reloadSemesterRecords = async () => {
    if (!supabase || !authProfile || authProfile.role !== 'student') return;
    const res = await recordService.loadSemesterBookData(authProfile.id, activeSemester);
    if (!res.data) return;

    setActiveBookId(res.data.bookId);
    setActiveAcademicYearId(res.data.academicYearId);
    setActiveSemesterId(res.data.semesterId);
    setThemeIdBySequence(res.data.themeIdBySequence);
    setCoverIdentity((prev) => ({
      ...prev,
      academicYear: res.data?.academicYearLabel ?? prev.academicYear,
    }));

    setRecordsBySemester((prev) => {
      const fresh = createInitialSemesterRecords();
      for (const rec of res.data!.records) {
        if (rec.sequenceNo >= 1 && rec.sequenceNo <= MAX_RECORDS_PER_SEMESTER) {
          fresh[rec.sequenceNo] = rec;
        }
      }
      return {
        ...prev,
        [activeSemester]: fresh,
      };
    });
  };

  useEffect(() => {
    void reloadSemesterRecords();
  }, [authProfile?.id, activeSemester]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthProfile(null);
    setPreviewRole('student');
    setCoverIdentity((prev) => ({
      ...prev,
      fullName: '',
      nickname: '',
      className: '',
      formLevel: '',
    }));
  };

  const handleSetActiveSemester = (semester: SemesterNumber) => {
    setActiveSemester(semester);
    setCoverIdentity((prev) => ({ ...prev, semesterNumber: semester }));
  };

  const updateCoverIdentity = (patch: Partial<BookCoverIdentity>) => {
    setCoverIdentity((prev) => ({ ...prev, ...patch }));
  };

  const getRecord = (sequenceNo: number): SessionReadingRecord => {
    const safeNum = Math.min(
      MAX_RECORDS_PER_SEMESTER,
      Math.max(1, Math.floor(sequenceNo) || 1)
    );
    return recordsBySemester[activeSemester][safeNum];
  };

  const updateRecord = (
    sequenceNo: number,
    updater: (prev: SessionReadingRecord) => SessionReadingRecord
  ) => {
    const safeNum = Math.min(
      MAX_RECORDS_PER_SEMESTER,
      Math.max(1, Math.floor(sequenceNo) || 1)
    );
    setRecordsBySemester((prev) => {
      const semRecords = prev[activeSemester];
      const updated = updater(semRecords[safeNum]);
      const normalized: SessionReadingRecord = {
        ...updated,
        themeNameSnapshot:
          updated.themeSequenceNo !== ''
            ? getThemeNameBySequence(updated.themeSequenceNo)
            : '',
      };
      return {
        ...prev,
        [activeSemester]: {
          ...semRecords,
          [safeNum]: normalized,
        },
      };
    });
  };

  const addSessionAttachments = (
    sequenceNo: number,
    files: File[],
    defaultAttachmentType: AttachmentType
  ) => {
    updateRecord(sequenceNo, (prev) => {
      const baseOrder = prev.attachments.length;
      const newItems: SessionAttachmentItem[] = files.map((file, idx) => {
        const previewUrl = URL.createObjectURL(file);
        objectUrlsRef.current.add(previewUrl);
        return {
          id: `${sequenceNo}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
          sequenceNo,
          originalFilename: file.name,
          mimeType: file.type || 'application/octet-stream',
          fileSizeBytes: file.size,
          attachmentType: defaultAttachmentType,
          previewUrl,
          displayOrder: baseOrder + idx + 1,
        };
      });
      return {
        ...prev,
        attachments: [...prev.attachments, ...newItems],
      };
    });
  };

  const updateAttachmentMeta = (
    sequenceNo: number,
    attachmentId: string,
    patch: Partial<Pick<SessionAttachmentItem, 'attachmentType'>>
  ) => {
    updateRecord(sequenceNo, (prev) => ({
      ...prev,
      attachments: prev.attachments.map((item) =>
        item.id === attachmentId ? { ...item, ...patch } : item
      ),
    }));
  };

  const reorderAttachment = (
    sequenceNo: number,
    attachmentId: string,
    direction: 'up' | 'down'
  ) => {
    updateRecord(sequenceNo, (prev) => {
      const idx = prev.attachments.findIndex((a) => a.id === attachmentId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.attachments.length) return prev;
      const copy = [...prev.attachments];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return {
        ...prev,
        attachments: copy.map((item, i) => ({ ...item, displayOrder: i + 1 })),
      };
    });
  };

  const removeAttachment = (sequenceNo: number, attachmentId: string) => {
    updateRecord(sequenceNo, (prev) => {
      const target = prev.attachments.find((a) => a.id === attachmentId);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        objectUrlsRef.current.delete(target.previewUrl);
      }
      return {
        ...prev,
        attachments: prev.attachments
          .filter((a) => a.id !== attachmentId)
          .map((item, i) => ({ ...item, displayOrder: i + 1 })),
      };
    });
  };

  const replaceAttachmentFile = (
    sequenceNo: number,
    attachmentId: string,
    newFile: File
  ) => {
    updateRecord(sequenceNo, (prev) => ({
      ...prev,
      attachments: prev.attachments.map((item) => {
        if (item.id !== attachmentId) return item;
        URL.revokeObjectURL(item.previewUrl);
        objectUrlsRef.current.delete(item.previewUrl);
        const nextUrl = URL.createObjectURL(newFile);
        objectUrlsRef.current.add(nextUrl);
        return {
          ...item,
          originalFilename: newFile.name,
          mimeType: newFile.type || 'application/octet-stream',
          fileSizeBytes: newFile.size,
          previewUrl: nextUrl,
        };
      }),
    }));
  };

  const filledRecordCount = useMemo(() => {
    const semRecords = recordsBySemester[activeSemester];
    return Object.values(semRecords).filter(
      (r) =>
        r.materialTitle.trim() !== '' ||
        r.readingDate !== '' ||
        r.themeSequenceNo !== '' ||
        r.synopsis.trim() !== '' ||
        r.attachments.length > 0
    ).length;
  }, [recordsBySemester, activeSemester]);

  const value: AppShellContextValue = {
    authProfile,
    authLoading,
    refreshAuthProfile: loadAuthenticatedProfile,
    signOut,
    previewRole: authProfile ? authProfile.role : previewRole,
    setPreviewRole,
    activeSemester,
    setActiveSemester: handleSetActiveSemester,
    activeBookId,
    activeAcademicYearId,
    activeSemesterId,
    themeIdBySequence,
    reloadSemesterRecords,
    coverIdentity,
    updateCoverIdentity,
    recordsBySemester,
    getRecord,
    updateRecord,
    addSessionAttachments,
    updateAttachmentMeta,
    reorderAttachment,
    removeAttachment,
    replaceAttachmentFile,
    filledRecordCount,
  };

  return (
    <AppShellContext.Provider value={value}>{children}</AppShellContext.Provider>
  );
}

export function useAppShell(): AppShellContextValue {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error('useAppShell mesti digunakan dalam AppShellProvider.');
  }
  return ctx;
}
