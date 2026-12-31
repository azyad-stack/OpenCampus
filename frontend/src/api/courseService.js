import axiosClient from './axiosClient';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

const INITIAL_COURSES = [
  {
    id: 1,
    titre: 'Développement Web Full-Stack React & Spring Boot',
    categorie: 'Génie Logiciel',
    formateur: 'Pr. Formateur',
    description: 'Apprenez à concevoir une plateforme web moderne avec REST API, WebSocket et gestion des médias.',
    enrolled: true,
    completedLessons: [101],
    lastLeconId: 101,
    quizPassed: false,
    quizScore: null,
    chapitres: [
      {
        id: 10,
        titre: 'Chapitre 1 : Fondamentaux',
        lecons: [
          {
            id: 101,
            titre: 'Introduction & Architecture Frontend',
            dureeMinutes: 12,
            mediaUrl: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
            pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          },
          {
            id: 102,
            titre: 'Gestion d’état avec Context API & Axios',
            dureeMinutes: 16,
            mediaUrl: 'https://www.youtube.com/watch?v=9SGDpanrc8U',
            pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          },
        ],
      },
      {
        id: 11,
        titre: 'Chapitre 2 : Collaboration Temps Réel',
        lecons: [
          {
            id: 103,
            titre: 'Intégration WebSocket STOMP dans React',
            dureeMinutes: 14,
            mediaUrl: 'https://www.youtube.com/watch?v=fqMOX6JJhGo',
            pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 1,
        question: 'Quel hook React permet de consommer un contexte global ?',
        options: ['useEffect', 'useContext', 'useRef', 'useMemo'],
        correctIndex: 1,
      },
      {
        id: 2,
        question: 'Quel protocole permet le chat en temps réel dans OpenCampus ?',
        options: ['SMTP', 'WebSocket STOMP', 'FTP', 'IMAP'],
        correctIndex: 1,
      },
    ],
    forum: [
      {
        id: 1,
        auteur: 'Yassine (APPRENANT)',
        titre: 'Question sur la leçon 2',
        contenu: 'Est-ce que la progression est sauvegardée automatiquement après actualisation ?',
        date: '31/12/2026 10:15',
      },
    ],
  },
];

const INITIAL_USERS = [
  { id: 1, nom: 'Admin OpenCampus', email: 'admin@edulearn.ma', role: 'ADMIN' },
  { id: 2, nom: 'Pr. Formateur', email: 'formateur@edulearn.ma', role: 'FORMATEUR' },
  { id: 3, nom: 'Étudiant Test', email: 'apprenant@edulearn.ma', role: 'APPRENANT' },
];

const readStore = (key, fallback) => {
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
};

const writeStore = (key, value) => localStorage.setItem(key, JSON.stringify(value));

function createMockPdfBlob(courseTitle, studentName) {
  const line = `OpenCampus Certificat - ${studentName} - ${courseTitle}`.replace(/[()]/g, '');
  const content = `BT /F1 16 Tf 40 240 Td (CERTIFICAT DE COMPLETION) Tj 0 -35 Td /F1 12 Tf (${line}) Tj ET`;
  const pdf = `%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 396] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n4 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj\n5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

export const courseService = {
  async login(email, password) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.post('/auth/login', { email, password });
      return data;
    }
    const users = readStore('edulearn_users', INITIAL_USERS);
    const user = users.find((u) => u.email === email) || {
      id: Date.now(),
      nom: email.split('@')[0],
      email,
      role: email.includes('admin') ? 'ADMIN' : email.includes('formateur') ? 'FORMATEUR' : 'APPRENANT',
    };
    return { token: `mock-token-${user.role}`, user };
  },

  async register(payload) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.post('/auth/register', payload);
      return data;
    }
    const users = readStore('edulearn_users', INITIAL_USERS);
    const user = { id: Date.now(), nom: payload.nom, email: payload.email, role: payload.role };
    writeStore('edulearn_users', [...users, user]);
    return { token: `mock-token-${user.role}`, user };
  },

  async logout() {
    if (!USE_MOCK) {
      try {
        await axiosClient.post('/auth/logout');
      } catch {
        // Ignore network errors on logout
      }
    }
  },

  async getUsers() {
    if (!USE_MOCK) {
      const { data } = await axiosClient.get('/admin/users');
      return data;
    }
    return readStore('edulearn_users', INITIAL_USERS);
  },

  async updateUserRole(userId, role) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.patch(`/admin/users/${userId}/role`, { role });
      return data;
    }
    const users = readStore('edulearn_users', INITIAL_USERS).map((u) =>
      u.id === userId ? { ...u, role } : u
    );
    writeStore('edulearn_users', users);
    return users;
  },

  async deleteUser(userId) {
    if (!USE_MOCK) {
      await axiosClient.delete(`/admin/users/${userId}`);
      return;
    }
    const users = readStore('edulearn_users', INITIAL_USERS).filter((u) => u.id !== userId);
    writeStore('edulearn_users', users);
  },

  async getCourses() {
    if (!USE_MOCK) {
      const { data } = await axiosClient.get('/cours');
      return data;
    }
    return readStore('edulearn_courses', INITIAL_COURSES);
  },

  async getCourseById(id) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.get(`/cours/${id}`);
      return data;
    }
    return readStore('edulearn_courses', INITIAL_COURSES).find((c) => String(c.id) === String(id));
  },

  async createCourse(courseData) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.post('/cours', courseData);
      return data;
    }
    const courses = readStore('edulearn_courses', INITIAL_COURSES);
    const created = {
      ...courseData,
      id: Date.now(),
      enrolled: false,
      completedLessons: [],
      lastLeconId: courseData.chapitres?.[0]?.lecons?.[0]?.id || null,
      quizPassed: false,
      quizScore: null,
      forum: [],
    };
    writeStore('edulearn_courses', [created, ...courses]);
    return created;
  },

  async uploadMedia(file) {
    if (!USE_MOCK) {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await axiosClient.post('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    }
    return { url: URL.createObjectURL(file), fileName: file.name, type: file.type };
  },

  async enrollCourse(courseId) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.post(`/cours/${courseId}/enroll`);
      return data;
    }
    const courses = readStore('edulearn_courses', INITIAL_COURSES).map((c) =>
      String(c.id) === String(courseId) ? { ...c, enrolled: true } : c
    );
    writeStore('edulearn_courses', courses);
    return { enrolled: true };
  },

  async updateProgress(courseId, leconId, completed = true, timeSpentMinutes = 5) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.post(`/cours/${courseId}/progress`, {
        leconId,
        completed,
        timeSpentMinutes,
      });
      return data;
    }
    const courses = readStore('edulearn_courses', INITIAL_COURSES).map((c) => {
      if (String(c.id) !== String(courseId)) return c;
      const done = new Set(c.completedLessons || []);
      if (completed) done.add(leconId);
      return { ...c, completedLessons: Array.from(done), lastLeconId: leconId };
    });
    writeStore('edulearn_courses', courses);
    return courses.find((c) => String(c.id) === String(courseId));
  },

  async submitQuiz(courseId, answers, questions) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.post(`/cours/${courseId}/quiz/submit`, { answers });
      return data;
    }
    let score = 0;
    questions.forEach((q) => {
      if (Number(answers[q.id]) === Number(q.correctIndex)) score += 1;
    });
    const total = questions.length || 1;
    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= 60;
    const courses = readStore('edulearn_courses', INITIAL_COURSES).map((c) =>
      String(c.id) === String(courseId) ? { ...c, quizPassed: passed, quizScore: percentage } : c
    );
    writeStore('edulearn_courses', courses);
    return { score, total, percentage, passed };
  },

  async downloadCertificate(courseId, courseTitle, studentName) {
    let blob;
    if (!USE_MOCK) {
      const response = await axiosClient.get(`/cours/${courseId}/certificate`, {
        responseType: 'blob',
      });
      blob = response.data;
    } else {
      blob = createMockPdfBlob(courseTitle, studentName);
    }
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `certificat-cours-${courseId}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async getForumPosts(courseId) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.get(`/cours/${courseId}/forum`);
      return data;
    }
    const course = readStore('edulearn_courses', INITIAL_COURSES).find((c) => String(c.id) === String(courseId));
    return course?.forum || [];
  },

  async addForumPost(courseId, post) {
    if (!USE_MOCK) {
      const { data } = await axiosClient.post(`/cours/${courseId}/forum`, post);
      return data;
    }
    const created = { id: Date.now(), ...post, date: new Date().toLocaleString('fr-FR') };
    const courses = readStore('edulearn_courses', INITIAL_COURSES).map((c) =>
      String(c.id) === String(courseId) ? { ...c, forum: [created, ...(c.forum || [])] } : c
    );
    writeStore('edulearn_courses', courses);
    return created;
  },

  async getInstructorAnalytics() {
    if (!USE_MOCK) {
      const { data } = await axiosClient.get('/analytics/formateur');
      return data;
    }
    const courses = readStore('edulearn_courses', INITIAL_COURSES);
    return {
      totalLearners: 42,
      avgCompletion: 76,
      avgScore: 84,
      avgTimeMinutes: 135,
      courses: courses.map((c, idx) => ({
        id: c.id,
        titre: c.titre,
        inscrits: 24 + idx * 8,
        tauxCompletion: c.quizPassed ? 92 : 71,
        scoreMoyen: c.quizScore ?? 82,
        tempsMoyenMin: 48 + idx * 15,
      })),
    };
  },
};
