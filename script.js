document.addEventListener('DOMContentLoaded', () => {
    
    // Nodos de Autenticación y Control de Roles
    const screenLogin = document.getElementById('screenLogin');
    const loginForm = document.getElementById('loginForm');
    const loginUserEl = document.getElementById('loginUser');
    const loginPasswordEl = document.getElementById('loginPassword');
    const topActionBar = document.getElementById('topActionBar');
    const evaluationActionBar = document.getElementById('evaluationActionBar');
    const whatsappButton = document.getElementById('whatsappButton');
    
    // Nodos de error de login en Modal UX
    const loginErrorModal = document.getElementById('loginErrorModal');
    const errorModalCloseX = document.getElementById('errorModalCloseX');
    const errorModalCloseBtn = document.getElementById('errorModalCloseBtn');
    
    // Nodos Principales de Arquitectura multi-pantalla
    const screenConfig = document.getElementById('screenConfig');
    const screenEvaluation = document.getElementById('screenEvaluation');
    const mainHeaderTitle = document.getElementById('mainHeaderTitle');
    
    // Formularios y Controladores Globales
    const rubricCreatorForm = document.getElementById('rubricCreatorForm');
    const criteriaContainer = document.getElementById('criteriaContainer');
    const btnAddCriterion = document.getElementById('btnAddCriterion');
    const btnBackToEdit = document.getElementById('btnBackToEdit');
    const rubricAccordionGroup = document.getElementById('rubricAccordionGroup');
    
    // Formulario de Evaluación Interno
    const evaluationForm = document.getElementById('evaluationForm');
    const finalGradeEl = document.getElementById('finalGrade');
    const performanceLevelEl = document.getElementById('performanceLevel');
    const dateInput = document.getElementById('evaluationDate');
    const btnSave = document.getElementById('btnSave');
    const btnClear = document.getElementById('btnClear');
    const toast = document.getElementById('toast');

    // Modales de Retroalimentación
    const feedbackModal = document.getElementById('feedbackModal');
    const modalCloseX = document.getElementById('modalCloseX');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalStudentMeta = document.getElementById('modalStudentMeta');
    const modalScoreValue = document.getElementById('modalScoreValue');
    const modalLevelValue = document.getElementById('modalLevelValue');
    const modalFeedbackText = document.getElementById('modalFeedbackText');

    // Base de datos local en memoria del Instrumento
    let currentCriteriaCount = 0;
    let rubricSchema = null;
    let currentUserRole = 'Docente'; 

    // BANCO DE DATOS PRESELECCIONADOS POR DEFECTO
    const defaultCriteriaData = [
        {
            title: "Estructura HTML5", weight: 15, icon: "html",
            lvl4: "Utiliza correctamente etiquetas semánticas HTML5 y estructura organizada.",
            lvl3: "Presenta estructura adecuada con mínimos errores. (ver imagen anexa en reportes)",
            lvl2: "Existen errores de organización o uso limitado de etiquetas semánticas.",
            lvl1: "Estructura incorrecta o desordenada."
        },
        {
            title: "Diseño CSS3", weight: 20, icon: "css",
            lvl4: "Diseño atractivo, consistente, responsive y profesional.",
            lvl3: "Diseño adecuado con pocos detalles de mejora.",
            lvl2: "Diseño básico con problemas de presentación.",
            lvl1: "Diseño deficiente o sin estilos adecuados."
        },
        {
            title: "Funcionalidad JavaScript", weight: 20, icon: "javascript",
            lvl4: "Implementa correctamente interacciones y funcionalidades dinámicas.",
            lvl3: "Funcionalidades operan con pequeños errores.",
            lvl2: "Funcionalidades limitadas o incompleta.",
            lvl1: "No implementa JavaScript o presenta fallos graves."
        }
    ];

    // CONTROL DE FLUJO DE LOGUEO MODIFICADO CON MODAL UX
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = loginUserEl.value.trim();
        const password = loginPasswordEl.value;

        if (username === 'Alumno' && password === 'Alumno') {
            currentUserRole = 'Alumno';
            screenLogin.classList.add('hidden');
            whatsappButton.classList.add('hidden'); 
            
            ensureSchemaIsLoaded();
            renderEvaluationScreen(rubricSchema);
        } 
        else if (username === 'Docente' && password === 'Admin123*') {
            currentUserRole = 'Docente';
            screenLogin.classList.add('hidden');
            loadConfiguratorDirectly();
        } 
        else {
            // MEJORA: Apertura del modal estilizado en vez del alert nativo
            loginErrorModal.classList.add('show');
        }
    });

    // Controladores de cierre para el modal de error
    const closeErrorModal = () => loginErrorModal.classList.remove('show');
    errorModalCloseX.addEventListener('click', closeErrorModal);
    errorModalCloseBtn.addEventListener('click', closeErrorModal);
    loginErrorModal.addEventListener('click', (e) => { if (e.target === loginErrorModal) closeErrorModal(); });

    function ensureSchemaIsLoaded() {
        const saved = localStorage.getItem('nexus_dynamic_rubric_save');
        if (saved) {
            try {
                const state = JSON.parse(saved);
                rubricSchema = state.rubricSchema;
                return;
            } catch (e) {
                console.error("Error cargando caché", e);
            }
        }
        rubricSchema = {
            meta: {
                educationLevel: "Media Superior",
                subject: "Desarrollo Web",
                activity: "Diseño y desarrollo de una landing page funcional",
                totalPoints: "100",
                objective: "Evaluar las competencias de los estudiantes en el diseño, desarrollo e implementación de una página web funcional utilizando HTML5, CSS3 y JavaScript.",
                teacher: "Ing. Héctor L. Pérez"
            },
            criteria: defaultCriteriaData.map((c, idx) => ({ ...c, id: `crit_node_${idx}` }))
        };
    }

    function loadConfiguratorDirectly() {
        mainHeaderTitle.textContent = "Creador y Configurador de Rúbricas Dinámicas";
        screenConfig.classList.remove('hidden');
        screenEvaluation.classList.add('hidden');
        whatsappButton.classList.add('hidden'); 

        const saved = localStorage.getItem('nexus_dynamic_rubric_save');
        if (saved) {
            try {
                const state = JSON.parse(saved);
                rubricSchema = state.rubricSchema;
                
                document.getElementById('setupEducationLevel').value = rubricSchema.meta.educationLevel;
                document.getElementById('setupSubject').value = rubricSchema.meta.subject;
                document.getElementById('setupActivity').value = rubricSchema.meta.activity;
                document.getElementById('setupTotalPoints').value = rubricSchema.meta.totalPoints;
                document.getElementById('setupObjective').value = rubricSchema.meta.objective;
                document.getElementById('setupTeacher').value = rubricSchema.meta.teacher;
                
                criteriaContainer.innerHTML = '';
                rubricSchema.criteria.forEach(item => addNewCriterionRow(item));
                return;
            } catch(e) {
                console.error(e);
            }
        }
        initCreatorDefaults();
    }

    function initCreatorDefaults() {
        document.getElementById('setupEducationLevel').value = "Media Superior";
        document.getElementById('setupSubject').value = "Desarrollo Web";
        document.getElementById('setupActivity').value = "Diseño y desarrollo de una landing page funcional";
        document.getElementById('setupTotalPoints').value = "100";
        document.getElementById('setupObjective').value = "Evaluar las competencias de los estudiantes en el diseño, desarrollo e implementación de una página web funcional utilizando HTML5, CSS3 y JavaScript, considerando aspectos técnicos, estéticos y buenas prácticas.";
        document.getElementById('setupTeacher').value = "Ing. Héctor L. Pérez";

        criteriaContainer.innerHTML = '';
        defaultCriteriaData.forEach(item => {
            addNewCriterionRow(item);
        });
    }

    function addNewCriterionRow(data = null) {
        currentCriteriaCount++;
        const uniqueId = `criterion_${Date.now()}_${currentCriteriaCount}`;
        
        const rowHTML = `
            <div class="criterion-setup-card" id="${uniqueId}">
                <div class="criterion-card-header">
                    <span class="material-symbols-outlined drag-handle">menu</span>
                    <span class="criterion-number-label">Criterio N°</span>
                    <button type="button" class="btn-remove-criterion" onclick="this.closest('.criterion-setup-card').remove()">
                        <span class="material-symbols-outlined">delete</span> Borrar Criterio
                    </button>
                </div>
                <div class="criterion-card-body">
                    <div class="inputs-row">
                        <div class="form-group flex-3">
                            <label>Nombre del Criterio:</label>
                            <input type="text" class="input-crit-title" required value="${data ? data.title : ''}" placeholder="Ej. Responsividad o Usabilidad">
                        </div>
                        <div class="form-group flex-1">
                            <label>Ponderación (%):</label>
                            <input type="number" class="input-crit-weight" required min="1" max="100" value="${data ? data.weight : '10'}" placeholder="Ej. 15">
                        </div>
                        <div class="form-group flex-1">
                            <label>Icono (ID):</label>
                            <select class="input-crit-icon">
                                <option value="code" ${data && data.icon==='code'?'selected':''}>Código</option>
                                <option value="html" ${data && data.icon==='html'?'selected':''}>HTML</option>
                                <option value="css" ${data && data.icon==='css'?'selected':''}>CSS</option>
                                <option value="javascript" ${data && data.icon==='javascript'?'selected':''}>JS</option>
                                <option value="devices" ${data && data.icon==='devices'?'selected':''}>Devices</option>
                                <option value="lightbulb" ${data && data.icon==='lightbulb'?'selected':''}>Foco</option>
                                <option value="text_snippet" ${data && data.icon==='text_snippet'?'selected':''}>Texto</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="indicators-grid-setup">
                        <div class="form-group label-lvl-4">
                            <label>Nivel 4 - Excelente descriptor:</label>
                            <textarea class="input-crit-lvl4" required rows="2" placeholder="Descriptor nivel excelente">${data ? data.lvl4 : ''}</textarea>
                        </div>
                        <div class="form-group label-lvl-3">
                            <label>Nivel 3 - Bueno descriptor:</label>
                            <textarea class="input-crit-lvl3" required rows="2" placeholder="Descriptor nivel bueno">${data ? data.lvl3 : ''}</textarea>
                        </div>
                        <div class="form-group label-lvl-2">
                            <label>Nivel 2 - Satisfactorio descriptor:</label>
                            <textarea class="input-crit-lvl2" required rows="2" placeholder="Descriptor nivel satisfactorio">${data ? data.lvl2 : ''}</textarea>
                        </div>
                        <div class="form-group label-lvl-1">
                            <label>Nivel 1 - Insuficiente descriptor:</label>
                            <textarea class="input-crit-lvl1" required rows="2" placeholder="Descriptor nivel insuficiente">${data ? data.lvl1 : ''}</textarea>
                        </div>
                    </div>
                </div>
            </div>
        `;
        criteriaContainer.insertAdjacentHTML('beforeend', rowHTML);
    }

    btnAddCriterion.addEventListener('click', () => addNewCriterionRow());

    rubricCreatorForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const weightInputs = document.querySelectorAll('.input-crit-weight');
        let totalWeightSum = 0;
        weightInputs.forEach(input => totalWeightSum += parseFloat(input.value || 0));

        if (totalWeightSum !== 100) {
            alert(`Error de Ponderación: La suma de los criterios debe ser exactamente 100%. Actualmente suma: ${totalWeightSum}%. Por favor, cuadre los valores.`);
            return;
        }

        const criterionCards = document.querySelectorAll('.criterion-setup-card');
        const compiledCriteria = [];

        criterionCards.forEach((card, index) => {
            compiledCriteria.push({
                id: `crit_node_${index}`,
                title: card.querySelector('.input-crit-title').value,
                weight: parseFloat(card.querySelector('.input-crit-weight').value),
                icon: card.querySelector('.input-crit-icon').value,
                lvl4: card.querySelector('.input-crit-lvl4').value,
                lvl3: card.querySelector('.input-crit-lvl3').value,
                lvl2: card.querySelector('.input-crit-lvl2').value,
                lvl1: card.querySelector('.input-crit-lvl1').value
            });
        });

        rubricSchema = {
            meta: {
                educationLevel: document.getElementById('setupEducationLevel').value,
                subject: document.getElementById('setupSubject').value,
                activity: document.getElementById('setupActivity').value,
                totalPoints: document.getElementById('setupTotalPoints').value,
                objective: document.getElementById('setupObjective').value,
                teacher: document.getElementById('setupTeacher').value
            },
            criteria: compiledCriteria
        };

        renderEvaluationScreen(rubricSchema);
    });

    function renderEvaluationScreen(schema) {
        document.getElementById('renderEducationLevel').textContent = schema.meta.educationLevel;
        document.getElementById('renderSubject').textContent = schema.meta.subject;
        document.getElementById('renderActivity').textContent = schema.meta.activity;
        document.getElementById('renderTotalPoints').textContent = `${schema.meta.totalPoints} puntos`;
        document.getElementById('renderObjective').textContent = schema.meta.objective;
        document.getElementById('teacherName').value = schema.meta.teacher;

        rubricAccordionGroup.innerHTML = '';
        
        schema.criteria.forEach(criterion => {
            const accordionHTML = `
                <div class="accordion-item" data-weight="${criterion.weight}">
                    <button class="accordion-trigger" type="button">
                        <span class="material-symbols-outlined row-icon">${criterion.icon}</span>
                        <span class="accordion-title">${criterion.title} (Ponderación: ${criterion.weight}%)</span>
                        <div class="trigger-right">
                            <select class="score-selector" data-criterion="${criterion.id}" ${currentUserRole === 'Alumno' ? 'disabled' : ''}>
                                <option value="4" selected>4 - Excelente</option>
                                <option value="3">3 - Bueno</option>
                                <option value="2">2 - Satisfactorio</option>
                                <option value="1">1 - Insuficiente</option>
                            </select>
                            <span class="material-symbols-outlined arrow">expand_more</span>
                        </div>
                    </button>
                    <div class="accordion-content">
                        <div class="details-grid">
                            <div class="detail-box lvl-4" data-value="4"><strong>Excelente (4 pts):</strong> ${criterion.lvl4}</div>
                            <div class="detail-box lvl-3" data-value="3"><strong>Bueno (3 pts):</strong> ${criterion.lvl3}</div>
                            <div class="detail-box lvl-2" data-value="2"><strong>Satisfactorio (2 pts):</strong> ${criterion.lvl2}</div>
                            <div class="detail-box lvl-1" data-value="1"><strong>Insuficiente (1 pt):</strong> ${criterion.lvl1}</div>
                        </div>
                    </div>
                </div>
            `;
            rubricAccordionGroup.insertAdjacentHTML('beforeend', accordionHTML);
        });

        if (currentUserRole === 'Alumno') {
            mainHeaderTitle.textContent = "Consulta de Rúbrica de Evaluación";
            topActionBar.classList.add('hidden'); 
            evaluationActionBar.classList.add('hidden'); 
            whatsappButton.classList.add('hidden'); 
            
            document.getElementById('studentName').disabled = true;
            document.getElementById('evaluationDate').disabled = true;
            document.getElementById('gradeGroup').disabled = true;
        } else {
            mainHeaderTitle.textContent = "Instrumento de Evaluación y Asignación de Logros";
            topActionBar.classList.remove('hidden');
            evaluationActionBar.classList.remove('hidden');
            whatsappButton.classList.remove('hidden'); 
            
            document.getElementById('studentName').disabled = false;
            document.getElementById('evaluationDate').disabled = false;
            document.getElementById('gradeGroup').disabled = false;
        }

        bindEvaluationDOMEvents();
        
        screenConfig.classList.add('hidden');
        screenEvaluation.classList.remove('hidden');
        
        setDefaultDate();
        calculateGrade();
        
        if (currentUserRole === 'Docente') {
            const saved = localStorage.getItem('nexus_dynamic_rubric_save');
            if (saved) {
                const state = JSON.parse(saved);
                if (state.scores) {
                    Object.keys(state.scores).forEach(critId => {
                        const sel = rubricAccordionGroup.querySelector(`[data-criterion="${critId}"]`);
                        if (sel) sel.value = state.scores[critId];
                    });
                }
                calculateGrade();
            }
        }
    }

    btnBackToEdit.addEventListener('click', () => {
        screenEvaluation.classList.add('hidden');
        whatsappButton.classList.add('hidden'); 
        screenConfig.classList.remove('hidden');
        mainHeaderTitle.textContent = "Creador y Configurador de Rúbricas Dinámicas";
    });

    function bindEvaluationDOMEvents() {
        document.querySelectorAll('.accordion-trigger').forEach(trigger => {
            const cleanTrigger = trigger.cloneNode(true);
            trigger.parentNode.replaceChild(cleanTrigger, trigger);
            
            cleanTrigger.addEventListener('click', function(e) {
                if (e.target.tagName === 'SELECT' || e.target.tagName === 'OPTION') return;
                const item = this.parentElement;
                item.classList.toggle('active');
            });
        });

        if (currentUserRole === 'Docente') {
            rubricAccordionGroup.querySelectorAll('.score-selector').forEach(sel => {
                sel.addEventListener('change', () => {
                    calculateGrade();
                    saveToLocalStorage();
                });
            });

            rubricAccordionGroup.querySelectorAll('.detail-box').forEach(box => {
                box.addEventListener('click', function() {
                    const item = this.closest('.accordion-item');
                    const selector = item.querySelector('.score-selector');
                    selector.value = this.getAttribute('data-value');
                    calculateGrade();
                    saveToLocalStorage();
                });
            });
        }
    }

    function setDefaultDate() {
        if (!dateInput.value) {
            const today = new Date();
            let month = today.getMonth() + 1;
            let day = today.getDate();
            if (month < 10) month = '0' + month;
            if (day < 10) day = '0' + day;
            dateInput.value = `${today.getFullYear()}-${month}-${day}`;
        }
    }

    function updateBoxSelectionVisuals() {
        const items = rubricAccordionGroup.querySelectorAll('.accordion-item');
        items.forEach(item => {
            const currentVal = item.querySelector('.score-selector').value;
            item.querySelectorAll('.detail-box').forEach(box => {
                if (box.getAttribute('data-value') === currentVal) {
                    box.classList.add('selected-item');
                } else {
                    box.classList.remove('selected-item');
                }
            });
        });
    }

    function calculateGrade() {
        let rawScoreSum = 0;
        let totalPossibleWeight = 0;
        const scoreData = {};

        const items = rubricAccordionGroup.querySelectorAll('.accordion-item');
        items.forEach(item => {
            const weight = parseFloat(item.getAttribute('data-weight'));
            if (!weight) return; 
            const selector = item.querySelector('.score-selector');
            const score = parseInt(selector.value);
            
            rawScoreSum += (score / 4) * weight;
            totalPossibleWeight += weight;
            scoreData[selector.getAttribute('data-criterion')] = score;
        });

        if (totalPossibleWeight === 0) return { grade: "0.0", performance: "-" };

        const finalGrade = (rawScoreSum / totalPossibleWeight) * 100;
        const formattedGrade = finalGrade.toFixed(1);
        
        finalGradeEl.textContent = formattedGrade;

        let level = '';
        let colorClass = '';

        if (finalGrade >= 90) { level = 'Excelente'; colorClass = '#27ae60'; }
        else if (finalGrade >= 80) { level = 'Bueno'; colorClass = '#f39c12'; }
        else if (finalGrade >= 70) { level = 'Satisfactorio'; colorClass = '#3498db'; }
        else { level = 'Requiere mejorar'; colorClass = '#e74c3c'; }

        performanceLevelEl.textContent = level;
        performanceLevelEl.style.color = colorClass;

        updateBoxSelectionVisuals();

        return { grade: formattedGrade, performance: level, scores: scoreData };
    }

    function generateFeedbackContent(grade, performance) {
        const studentName = document.getElementById('studentName').value || 'El estudiante o equipo de trabajo';
        const gradeGroup = document.getElementById('gradeGroup').value || '-';
        
        modalStudentMeta.innerHTML = `
            <strong>Evaluado:</strong> ${studentName} &nbsp;|&nbsp; 
            <strong>Grupo:</strong> ${gradeGroup} &nbsp;|&nbsp; 
            <strong>Estatus:</strong> Evaluación Procesada Exitosamente
        `;
        
        let badgeColor = '#27ae60';
        if (performance === 'Bueno') badgeColor = '#f39c12';
        if (performance === 'Satisfactorio') badgeColor = '#3498db';
        if (performance === 'Requiere mejorar') badgeColor = '#e74c3c';

        modalScoreValue.textContent = grade;
        modalLevelValue.textContent = performance;
        modalLevelValue.style.backgroundColor = badgeColor;
        modalLevelValue.style.color = 'white';
        modalLevelValue.style.padding = '0.3rem 0.8rem';
        modalLevelValue.style.borderRadius = '4px';

        const numericGrade = parseFloat(grade);
        let feedbackLines = [];

        if (numericGrade >= 90) {
            feedbackLines = [
                '🌟 ¡Dominio sobresaliente de los temas evaluados!',
                '✅ Excelente nivel de comprensión demostrado en cada criterio.',
                '💪 Sigue así para mantener este alto estándar académico.',
                '🎯 Tu dedicación y esfuerzo se reflejan claramente en el resultado.'
            ];
        } else if (numericGrade >= 80) {
            feedbackLines = [
                '👍 Buen desempeño general con una comprensión sólida del contenido.',
                '✅ Dominio efectivo de la mayoría de los conceptos evaluados.',
                '🔧 Ajusta los pequeños detalles señalados para seguir mejorando.',
                '📈 Vas por muy buen camino, continúa con ese ritmo de trabajo.'
            ];
        } else if (numericGrade >= 70) {
            feedbackLines = [
                '📐 Desempeño aceptable que cumple con los requisitos mínimos.',
                '📖 Se evidencia una comprensión básica de los temas clave evaluados.',
                '🔍 Se recomienda repasar las dudas pendientes con atención.',
                '📚 Refuerza el estudio en los puntos débiles identificados en la rúbrica.'
            ];
        } else {
            feedbackLines = [
                '⚠️ El resultado actual no es suficiente para acreditar la actividad.',
                '📌 Es necesario repasar a fondo los temas principales del instrumento.',
                '🤝 Busca apoyo académico o de tutoría lo antes posible.',
                '🗓️ Reorganiza tus hábitos de estudio actuales para mejorar en la siguiente entrega.'
            ];
        }

        // Construir el contenido del modal como lista visual
        const ul = document.createElement('ul');
        ul.style.listStyle = 'none';
        ul.style.padding = '0';
        ul.style.margin = '0';
        ul.style.lineHeight = '2';

        feedbackLines.forEach(line => {
            const li = document.createElement('li');
            li.textContent = line;
            ul.appendChild(li);
        });

        modalFeedbackText.innerHTML = '';
        modalFeedbackText.appendChild(ul);
    }

    function openModal() {
        const calcs = calculateGrade();
        generateFeedbackContent(calcs.grade, calcs.performance);
        feedbackModal.classList.add('show');
    }
    function closeModal() { feedbackModal.classList.remove('show'); }

    modalCloseX.addEventListener('click', closeModal);
    modalCloseBtn.addEventListener('click', closeModal);
    feedbackModal.addEventListener('click', (e) => { if (e.target === feedbackModal) closeModal(); });

    function saveToLocalStorage() {
        if (!rubricSchema || currentUserRole !== 'Docente') return;
        const evaluationState = {
            rubricSchema: rubricSchema,
            studentName: document.getElementById('studentName').value,
            evaluationDate: document.getElementById('evaluationDate').value,
            gradeGroup: document.getElementById('gradeGroup').value,
            scores: calculateGrade().scores
        };
        localStorage.setItem('nexus_dynamic_rubric_save', JSON.stringify(evaluationState));
    }

    function showToast() {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    }

    btnSave.addEventListener('click', (e) => {
        e.preventDefault();
        if (evaluationForm.checkValidity()) {
            saveToLocalStorage();
            showToast();
            openModal();
        } else {
            evaluationForm.reportValidity();
        }
    });

    btnClear.addEventListener('click', () => {
        if (confirm('¿Deseas vaciar las puntuaciones y los registros del alumno de esta rúbrica actual?')) {
            evaluationForm.reset();
            rubricAccordionGroup.querySelectorAll('.score-selector').forEach(s => s.value = "4");
            setDefaultDate();
            calculateGrade();
            saveToLocalStorage();
        }
    });

    ['studentName', 'evaluationDate', 'gradeGroup'].forEach(fieldId => {
        document.getElementById(fieldId).addEventListener('change', saveToLocalStorage);
    });
});