/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

import {
    addChild,
    getAllChildren,
    updateChild,
    deleteChild,
    getChildById,
    searchChildren
} from './daofirebase.js';

// Bootstrap icons CDN for edit/delete icons
const iconLink = document.createElement('link');
iconLink.rel = 'stylesheet';
iconLink.href = 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css';
document.head.appendChild(iconLink);

document.addEventListener('deviceready', () => {

    // MVC - View
    class ChildView {
        constructor() {
            this.listEl = document.getElementById('childrenList');
        }

        // Novo método para calcular idade se houver ano
        getAgeFromBirthDate(birthDate) {
            // birthDate esperado: dd/mm/aaaa ou dd/mm
            const match = birthDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
            if (!match) return null;
            const [ , day, month, year ] = match;
            const birth = new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
            const today = new Date();
            let age = today.getFullYear() - birth.getFullYear();
            const m = today.getMonth() - (birth.getMonth());
            if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
                age--;
            }
            return age;
        }

        renderList(children, onEdit, onDelete) {
            if (!children.length) {
                this.listEl.innerHTML = '<div class="alert alert-info">Nenhuma criança cadastrada.</div>';
                return;
            }
            const currentMonth = new Date().getMonth() + 1;
            this.listEl.innerHTML = children.map(child => {
                let month = null;
                const match = child.birthDate.match(/^(\d{1,2})\/(\d{1,2})/);
                if (match) month = parseInt(match[2]);
                const isBirthdayMonth = month === currentMonth;

                // Calcular idade se possível
                const age = this.getAgeFromBirthDate(child.birthDate);
                const nameWithAge = age !== null ? `${child.name} <span class="badge bg-secondary ms-1">${age} anos</span>` : child.name;

                return `
                <div class="card mb-2 shadow-sm ${isBirthdayMonth ? 'border-warning bg-warning-subtle' : ''}">
                    <div class="card-body d-flex justify-content-between align-items-center">
                        <div>
                            <div class="fw-bold">${nameWithAge}</div>
                            <div class="text-muted small">${child.parent ? 'Responsável: ' + child.parent : ''}</div>
                            <div class="small">Nascimento: ${child.birthDate}</div>
                            ${isBirthdayMonth ? '<span class="badge bg-warning text-dark">Aniversário este mês!</span>' : ''}
                        </div>
                        <div>
                            <button class="btn btn-sm btn-outline-primary me-2" data-edit="${child.id}"><i class="bi bi-pencil"></i> Editar</button>
                            <button class="btn btn-sm btn-outline-danger" data-delete="${child.id}"><i class="bi bi-trash"></i> Excluir</button>
                        </div>
                    </div>
                </div>
                `;
            }).join('');
            this.listEl.querySelectorAll('[data-edit]').forEach(btn => {
                btn.onclick = () => onEdit(btn.getAttribute('data-edit'));
            });
            this.listEl.querySelectorAll('[data-delete]').forEach(btn => {
                btn.onclick = () => onDelete(btn.getAttribute('data-delete'));
            });
        }
        showModal(child, onSave) {
            const modalEl = new bootstrap.Modal(document.getElementById('childModal'));
            document.getElementById('childModalLabel').textContent = child ? 'Editar Criança' : 'Adicionar Criança';
            document.getElementById('childName').value = child ? child.name : '';
            document.getElementById('parentName').value = child ? child.parent || '' : '';
            document.getElementById('birthDate').value = child ? child.birthDate : '';
            document.getElementById('childForm').onsubmit = function(e) {
                e.preventDefault();
                const name = document.getElementById('childName').value.trim();
                const parent = document.getElementById('parentName').value.trim();
                const birthDate = document.getElementById('birthDate').value.trim();
                if (!name || !birthDate) return;
                onSave({ name, parent, birthDate });
                modalEl.hide();
            };
            modalEl.show();
        }
        showDeleteConfirm(onConfirm) {
            if (confirm('Tem certeza que deseja excluir esta criança?')) {
                onConfirm();
            }
        }
    }

    // MVC - Controller
    class ChildController {
        constructor(view) {
            this.view = view;
            this.currentEditId = null;
            this.init();
        }
        init() {
            this.render();
            document.getElementById('addChildBtn').onclick = () => {
                this.currentEditId = null;
                this.view.showModal(null, async data => {
                    await addChild(data);
                    this.render();
                });
            };
            document.getElementById('searchForm').onsubmit = e => {
                e.preventDefault();
                this.render();
            };
            document.getElementById('clearSearch').onclick = () => {
                document.getElementById('searchName').value = '';
                document.getElementById('searchDate').value = '';
                this.render();
            };
        }
        async render() {
            const name = document.getElementById('searchName').value.trim().toLowerCase();
            const date = document.getElementById('searchDate').value.trim();
            let children;
            if (name || date) {
                children = await searchChildren({ name, date });
            } else {
                children = await getAllChildren();
            }
            this.view.renderList(children, this.handleEdit.bind(this), this.handleDelete.bind(this));
        }
        async handleEdit(id) {
            const child = await getChildById(id);
            this.currentEditId = id;
            this.view.showModal(child, async data => {
                await updateChild(id, data);
                this.render();
            });
        }
        async handleDelete(id) {
            this.view.showDeleteConfirm(async () => {
                await deleteChild(id);
                this.render();
            });
        }
    }

    const view = new ChildView();
    new ChildController(view);

});
