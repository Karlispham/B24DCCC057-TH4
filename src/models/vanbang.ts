import { useCallback, useEffect, useMemo, useState } from 'react';

export type FieldType = 'string' | 'number' | 'date';

export interface Book {
  id: string;
  year: number;
  name: string;
  nextNumber: number;
  createdAt: string;
}

export interface Decision {
  id: string;
  bookId: string;
  soQD: string;
  ngayBanHanh: string;
  trichYeu: string;
  createdAt: string;
  searchCount: number;
}

export interface FieldConfig {
  id: string;
  key: string;
  label: string;
  type: FieldType;
}

export interface DiplomaRecord {
  id: string;
  bookId: string;
  decisionId: string;
  soVaoSo: number;
  soHieu: string;
  msv: string;
  hoTen: string;
  ngaySinh: string;
  fields: Record<string, string | number | null>;
  createdAt: string;
}

const STORAGE_KEYS = {
  books: 'vanbang_books',
  decisions: 'vanbang_decisions',
  fields: 'vanbang_fields',
  diplomas: 'vanbang_diplomas',
};

const getStorage = <T>(key: string): T[] => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
};

const setStorage = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const makeId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
};

const todayISO = () => new Date().toISOString();

const createSampleData = () => {
  const sampleBooks: Book[] = [
    { id: 'book-2023', year: 2023, name: 'Sổ văn bằng 2023', nextNumber: 3, createdAt: todayISO() },
    { id: 'book-2024', year: 2024, name: 'Sổ văn bằng 2024', nextNumber: 3, createdAt: todayISO() },
    { id: 'book-2025', year: 2025, name: 'Sổ văn bằng 2025', nextNumber: 2, createdAt: todayISO() },
  ];

  const sampleFields: FieldConfig[] = [
    { id: 'field-1', key: 'diem_trung_binh', label: 'Điểm trung bình', type: 'number' },
    { id: 'field-2', key: 'xep_hang', label: 'Xếp hạng', type: 'string' },
    { id: 'field-3', key: 'he_dao_tao', label: 'Hệ đào tạo', type: 'string' },
    { id: 'field-4', key: 'noi_sinh', label: 'Nơi sinh', type: 'string' },
    { id: 'field-5', key: 'dan_toc', label: 'Dân tộc', type: 'string' },
  ];

  const sampleDecisions: Decision[] = [
    { id: 'dec-1', bookId: 'book-2023', soQD: '123/2023/QĐ-ĐH', ngayBanHanh: '2023-06-15', trichYeu: 'Quyết định tốt nghiệp đợt 1 năm 2023', createdAt: todayISO(), searchCount: 0 },
    { id: 'dec-2', bookId: 'book-2023', soQD: '456/2023/QĐ-ĐH', ngayBanHanh: '2023-12-20', trichYeu: 'Quyết định tốt nghiệp đợt 2 năm 2023', createdAt: todayISO(), searchCount: 0 },
    { id: 'dec-3', bookId: 'book-2024', soQD: '789/2024/QĐ-ĐH', ngayBanHanh: '2024-06-10', trichYeu: 'Quyết định tốt nghiệp đợt 1 năm 2024', createdAt: todayISO(), searchCount: 0 },
    { id: 'dec-4', bookId: 'book-2024', soQD: '101/2024/QĐ-ĐH', ngayBanHanh: '2024-12-15', trichYeu: 'Quyết định tốt nghiệp đợt 2 năm 2024', createdAt: todayISO(), searchCount: 0 },
    { id: 'dec-5', bookId: 'book-2025', soQD: '202/2025/QĐ-ĐH', ngayBanHanh: '2025-06-05', trichYeu: 'Quyết định tốt nghiệp đợt 1 năm 2025', createdAt: todayISO(), searchCount: 0 },
  ];

  const sampleDiplomas: DiplomaRecord[] = [
    {
      id: 'dip-1',
      bookId: 'book-2023',
      decisionId: 'dec-1',
      soVaoSo: 1,
      soHieu: '2023-0001',
      msv: 'SV2023001',
      hoTen: 'Nguyễn Văn A',
      ngaySinh: '2000-01-01',
      fields: { diem_trung_binh: 8.5, xep_hang: 'Giỏi', he_dao_tao: 'Chính quy', noi_sinh: 'Hà Nội', dan_toc: 'Kinh' },
      createdAt: todayISO(),
    },
    {
      id: 'dip-2',
      bookId: 'book-2023',
      decisionId: 'dec-1',
      soVaoSo: 2,
      soHieu: '2023-0002',
      msv: 'SV2023002',
      hoTen: 'Trần Thị B',
      ngaySinh: '2000-02-02',
      fields: { diem_trung_binh: 7.8, xep_hang: 'Khá', he_dao_tao: 'Chính quy', noi_sinh: 'Hồ Chí Minh', dan_toc: 'Kinh' },
      createdAt: todayISO(),
    },
    {
      id: 'dip-3',
      bookId: 'book-2024',
      decisionId: 'dec-3',
      soVaoSo: 1,
      soHieu: '2024-0001',
      msv: 'SV2024001',
      hoTen: 'Lê Văn C',
      ngaySinh: '2001-03-03',
      fields: { diem_trung_binh: 9.0, xep_hang: 'Xuất sắc', he_dao_tao: 'Chất lượng cao', noi_sinh: 'Đà Nẵng', dan_toc: 'Kinh' },
      createdAt: todayISO(),
    },
    {
      id: 'dip-4',
      bookId: 'book-2024',
      decisionId: 'dec-3',
      soVaoSo: 2,
      soHieu: '2024-0002',
      msv: 'SV2024002',
      hoTen: 'Phạm Thị D',
      ngaySinh: '2001-04-04',
      fields: { diem_trung_binh: 8.2, xep_hang: 'Giỏi', he_dao_tao: 'Chính quy', noi_sinh: 'Cần Thơ', dan_toc: 'Kinh' },
      createdAt: todayISO(),
    },
    {
      id: 'dip-5',
      bookId: 'book-2025',
      decisionId: 'dec-5',
      soVaoSo: 1,
      soHieu: '2025-0001',
      msv: 'SV2025001',
      hoTen: 'Hoàng Văn E',
      ngaySinh: '2002-05-05',
      fields: { diem_trung_binh: 7.5, xep_hang: 'Khá', he_dao_tao: 'Chính quy', noi_sinh: 'Hải Phòng', dan_toc: 'Kinh' },
      createdAt: todayISO(),
    },
  ];

  return { sampleBooks, sampleDecisions, sampleFields, sampleDiplomas };
};

const useVanBangModel = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [fields, setFields] = useState<FieldConfig[]>([]);
  const [diplomas, setDiplomas] = useState<DiplomaRecord[]>([]);

  useEffect(() => {
    let loadedBooks = getStorage<Book>(STORAGE_KEYS.books);
    let loadedDecisions = getStorage<Decision>(STORAGE_KEYS.decisions);
    let loadedFields = getStorage<FieldConfig>(STORAGE_KEYS.fields);
    let loadedDiplomas = getStorage<DiplomaRecord>(STORAGE_KEYS.diplomas);

    if (loadedBooks.length === 0) {
      const { sampleBooks, sampleDecisions, sampleFields, sampleDiplomas } = createSampleData();
      loadedBooks = sampleBooks;
      loadedDecisions = sampleDecisions;
      loadedFields = sampleFields;
      loadedDiplomas = sampleDiplomas;
      setStorage(STORAGE_KEYS.books, loadedBooks);
      setStorage(STORAGE_KEYS.decisions, loadedDecisions);
      setStorage(STORAGE_KEYS.fields, loadedFields);
      setStorage(STORAGE_KEYS.diplomas, loadedDiplomas);
    }

    setBooks(loadedBooks);
    setDecisions(loadedDecisions);
    setFields(loadedFields);
    setDiplomas(loadedDiplomas);
  }, []);

  const saveBooks = useCallback(
    (data: Book[]) => {
      setBooks(data);
      setStorage(STORAGE_KEYS.books, data);
    },
    [setBooks],
  );

  const saveDecisions = useCallback(
    (data: Decision[]) => {
      setDecisions(data);
      setStorage(STORAGE_KEYS.decisions, data);
    },
    [setDecisions],
  );

  const saveFields = useCallback(
    (data: FieldConfig[]) => {
      setFields(data);
      setStorage(STORAGE_KEYS.fields, data);
    },
    [setFields],
  );

  const saveDiplomas = useCallback(
    (data: DiplomaRecord[]) => {
      setDiplomas(data);
      setStorage(STORAGE_KEYS.diplomas, data);
    },
    [setDiplomas],
  );

  const addBook = (year: number, name?: string) => {
    const existing = books.find((b) => b.year === year);
    if (existing) return existing;
    const newBook: Book = {
      id: makeId(),
      year,
      name: name || `${year}`,
      nextNumber: 1,
      createdAt: todayISO(),
    };
    const next = [newBook, ...books];
    saveBooks(next);
    return newBook;
  };

  const updateBook = (id: string, update: Partial<Book>) => {
    const next = books.map((b) => (b.id === id ? { ...b, ...update } : b));
    saveBooks(next);
    return next.find((b) => b.id === id);
  };

  const deleteBook = (id: string) => {
    saveBooks(books.filter((b) => b.id !== id));
    saveDecisions(decisions.filter((d) => d.bookId !== id));
    saveDiplomas(diplomas.filter((p) => p.bookId !== id));
  };

  const addDecision = (bookId: string, soQD: string, ngayBanHanh: string, trichYeu: string) => {
    const newDecision: Decision = {
      id: makeId(),
      bookId,
      soQD,
      ngayBanHanh,
      trichYeu,
      createdAt: todayISO(),
      searchCount: 0,
    };
    const next = [newDecision, ...decisions];
    saveDecisions(next);
    return newDecision;
  };

  const updateDecision = (id: string, update: Partial<Decision>) => {
    const next = decisions.map((d) => (d.id === id ? { ...d, ...update } : d));
    saveDecisions(next);
    return next.find((d) => d.id === id);
  };

  const deleteDecision = (id: string) => {
    saveDecisions(decisions.filter((d) => d.id !== id));
    saveDiplomas(diplomas.filter((p) => p.decisionId !== id));
  };

  const addField = (label: string, type: FieldType) => {
    const key = label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const existing = fields.find((f) => f.key === key);
    const newField: FieldConfig = {
      id: existing ? existing.id : makeId(),
      key,
      label: label.trim(),
      type,
    };
    const next = existing ? fields.map((f) => (f.id === existing.id ? newField : f)) : [...fields, newField];
    saveFields(next);
    return newField;
  };

  const deleteField = (id: string) => {
    const field = fields.find((f) => f.id === id);
    if (!field) return;
    saveFields(fields.filter((f) => f.id !== id));
    const nextDiplomas = diplomas.map((d) => {
      const copy = { ...d };
      if (copy.fields && Object.prototype.hasOwnProperty.call(copy.fields, field.key)) {
        const nextFields = { ...copy.fields };
        delete nextFields[field.key];
        copy.fields = nextFields;
      }
      return copy;
    });
    saveDiplomas(nextDiplomas);
  };

  const getNextSoVaoSo = (bookId: string) => {
    const book = books.find((b) => b.id === bookId);
    if (!book) return 1;
    const nextNumber = book.nextNumber;
    updateBook(bookId, { nextNumber: nextNumber + 1 });
    return nextNumber;
  };

  const buildSoHieu = (bookId: string, soVaoSo: number) => {
    const book = books.find((b) => b.id === bookId);
    if (!book) return `${soVaoSo}`;
    return `${book.year}-${soVaoSo.toString().padStart(4, '0')}`;
  };

  const addDiploma = (
    bookId: string,
    decisionId: string,
    msv: string,
    hoTen: string,
    ngaySinh: string,
    fieldValues: Record<string, string | number | null>,
  ) => {
    const soVaoSo = getNextSoVaoSo(bookId);
    const soHieu = buildSoHieu(bookId, soVaoSo);
    const newDiploma: DiplomaRecord = {
      id: makeId(),
      bookId,
      decisionId,
      soVaoSo,
      soHieu,
      msv,
      hoTen,
      ngaySinh,
      fields: fieldValues,
      createdAt: todayISO(),
    };
    const next = [newDiploma, ...diplomas];
    saveDiplomas(next);
    return newDiploma;
  };

  const updateDiploma = (id: string, update: Partial<DiplomaRecord>) => {
    const next = diplomas.map((d) => (d.id === id ? { ...d, ...update } : d));
    saveDiplomas(next);
    return next.find((d) => d.id === id);
  };

  const deleteDiploma = (id: string) => {
    saveDiplomas(diplomas.filter((d) => d.id !== id));
  };

  const incrementSearchCount = (decisionId: string) => {
    const next = decisions.map((d) => (d.id === decisionId ? { ...d, searchCount: (d.searchCount || 0) + 1 } : d));
    saveDecisions(next);
  };

  const searchDiplomas = (criteria: Partial<Pick<DiplomaRecord, 'soHieu' | 'soVaoSo' | 'msv' | 'hoTen' | 'ngaySinh'>>): DiplomaRecord[] => {
    const entries = Object.entries(criteria).filter(([, v]) => v !== undefined && v !== null && `${v}`.trim() !== '');
    if (entries.length < 2) return [];
    const results = diplomas.filter((d) => {
      return entries.every(([k, v]) => {
        const value = (d as any)[k];
        if (value === undefined || value === null) return false;
        return `${value}`.toLowerCase().includes(`${v}`.toLowerCase());
      });
    });
    if (results.length && (criteria as any).decisionId) incrementSearchCount((criteria as any).decisionId);
    return results;
  };

  const booksByYear = useMemo(() => [...books].sort((a, b) => b.year - a.year), [books]);

  return {
    books: booksByYear,
    decisions,
    fields,
    diplomas,
    addBook,
    updateBook,
    deleteBook,
    addDecision,
    updateDecision,
    deleteDecision,
    addField,
    deleteField,
    addDiploma,
    updateDiploma,
    deleteDiploma,
    searchDiplomas,
    incrementSearchCount,
  };
};

export type VanBangModel = ReturnType<typeof useVanBangModel>;
export default useVanBangModel;
