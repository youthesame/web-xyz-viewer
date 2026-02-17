const sampleMolecules = [
    {
        name: 'Thiophene (C4H4S)',
        xyz: `S  0.000  0.000  0.000
C  1.209  0.000  0.879
C  0.747  0.000  2.173
C -0.747  0.000  2.173
C -1.209  0.000  0.879
H  2.234  0.000  0.532
H  1.371  0.000  3.059
H -1.371  0.000  3.059
H -2.234  0.000  0.532`
    },
    {
        name: 'Methane (CH4)',
        xyz: `C  5.0  0.0  1.5
H  5.63  0.63  2.13
H  4.37 -0.63  2.13
H  4.37  0.63  0.87
H  5.63 -0.63  0.87`
    }
];

let viewer;
const molecules = [];
let moleculeId = 0;
let editingId = null;

function convertToStandardXYZ(xyzData) {
    const lines = xyzData.trim().split('\n').filter(line => line.trim());
    const atomCount = lines.length;
    return `${atomCount}\n\n${lines.join('\n')}`;
}

function initViewer() {
    const viewerBg = getComputedStyle(document.documentElement)
        .getPropertyValue('--viewer-bg').trim() || '#ffffff';

    viewer = $3Dmol.createViewer(document.getElementById('viewer'), {
        backgroundColor: viewerBg
    });
}

function addMolecule(name, xyzData) {
    const standardXYZ = convertToStandardXYZ(xyzData);
    const model = viewer.addModel(standardXYZ, 'xyz');
    model.setStyle({}, { sphere: { scale: 0.3 }, stick: {} });

    const id = moleculeId++;
    molecules.push({ id, name, xyz: xyzData, model, visible: true });

    renderMoleculeList();
    viewer.zoomTo();
    viewer.render();

    return id;
}

function updateMolecule(id, name, xyzData) {
    const mol = molecules.find(m => m.id === id);
    if (!mol) return;

    viewer.removeModel(mol.model);

    const standardXYZ = convertToStandardXYZ(xyzData);
    const newModel = viewer.addModel(standardXYZ, 'xyz');
    newModel.setStyle({}, { sphere: { scale: 0.3 }, stick: {} });

    if (!mol.visible) {
        newModel.hide();
    }

    mol.name = name;
    mol.xyz = xyzData;
    mol.model = newModel;

    renderMoleculeList();
    viewer.zoomTo();
    viewer.render();
}

function removeMolecule(id) {
    const index = molecules.findIndex(m => m.id === id);
    if (index === -1) return;

    const mol = molecules[index];
    viewer.removeModel(mol.model);
    molecules.splice(index, 1);

    renderMoleculeList();
    viewer.render();
}

function toggleMolecule(id, visible) {
    const mol = molecules.find(m => m.id === id);
    if (!mol) return;

    mol.visible = visible;
    if (visible) {
        mol.model.show();
    } else {
        mol.model.hide();
    }
    viewer.render();
}

function renderMoleculeList() {
    const container = document.getElementById('molecule-items');
    container.textContent = '';

    molecules.forEach(mol => {
        const item = document.createElement('div');
        item.className = 'molecule-item';
        item.dataset.id = mol.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `mol-${mol.id}`;
        checkbox.checked = mol.visible;

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = mol.name;

        const editButton = document.createElement('button');
        editButton.className = 'edit-btn';
        editButton.dataset.id = String(mol.id);
        editButton.textContent = 'Edit';

        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-btn';
        deleteButton.dataset.id = String(mol.id);
        deleteButton.textContent = 'Delete';

        item.append(checkbox, label, editButton, deleteButton);
        container.appendChild(item);
    });
}

function openEditDialog(id) {
    const mol = molecules.find(m => m.id === id);
    if (!mol) return;

    editingId = id;
    const dialog = document.getElementById('add-dialog');
    const title = dialog.querySelector('h3');
    const nameInput = document.getElementById('mol-name');
    const xyzInput = document.getElementById('mol-xyz');
    const confirmBtn = document.getElementById('confirm-add');

    title.textContent = 'Edit Molecule';
    nameInput.value = mol.name;
    xyzInput.value = mol.xyz;
    confirmBtn.textContent = 'Save';

    dialog.showModal();
}

function openAddDialog() {
    editingId = null;
    const dialog = document.getElementById('add-dialog');
    const title = dialog.querySelector('h3');
    const nameInput = document.getElementById('mol-name');
    const xyzInput = document.getElementById('mol-xyz');
    const confirmBtn = document.getElementById('confirm-add');

    title.textContent = 'Add Molecule';
    nameInput.value = '';
    xyzInput.value = '';
    confirmBtn.textContent = 'Add';

    dialog.showModal();
}

function initTheme() {
    const saved = localStorage.getItem('theme') || 'auto';
    setTheme(saved);
}

function setTheme(theme) {
    const root = document.documentElement;

    if (theme === 'auto') {
        root.removeAttribute('data-theme');
    } else {
        root.setAttribute('data-theme', theme);
    }

    localStorage.setItem('theme', theme);

    document.querySelectorAll('.theme-switcher button').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === theme);
    });

    updateViewerBackground();
}

function updateViewerBackground() {
    if (!viewer) return;

    const viewerBg = getComputedStyle(document.documentElement)
        .getPropertyValue('--viewer-bg').trim() || '#ffffff';
    viewer.setBackgroundColor(viewerBg);
}

function initEventListeners() {
    document.querySelector('.theme-switcher').addEventListener('click', e => {
        if (e.target.tagName === 'BUTTON') {
            setTheme(e.target.dataset.theme);
        }
    });

    document.getElementById('molecule-items').addEventListener('change', e => {
        if (e.target.type === 'checkbox') {
            const id = parseInt(e.target.id.replace('mol-', ''));
            toggleMolecule(id, e.target.checked);
        }
    });

    document.getElementById('molecule-items').addEventListener('click', e => {
        if (e.target.classList.contains('delete-btn')) {
            const id = parseInt(e.target.dataset.id);
            removeMolecule(id);
        } else if (e.target.classList.contains('edit-btn')) {
            const id = parseInt(e.target.dataset.id);
            openEditDialog(id);
        }
    });

    document.getElementById('molecule-items').addEventListener('dblclick', e => {
        const item = e.target.closest('.molecule-item');
        if (item && !e.target.classList.contains('delete-btn') && !e.target.classList.contains('edit-btn')) {
            const id = parseInt(item.dataset.id);
            openEditDialog(id);
        }
    });

    const dialog = document.getElementById('add-dialog');
    const nameInput = document.getElementById('mol-name');
    const xyzInput = document.getElementById('mol-xyz');

    document.getElementById('add-molecule').addEventListener('click', openAddDialog);

    document.getElementById('cancel-add').addEventListener('click', () => {
        dialog.close();
    });

    document.getElementById('confirm-add').addEventListener('click', e => {
        e.preventDefault();
        const name = nameInput.value.trim();
        const xyz = xyzInput.value.trim();

        if (name && xyz) {
            if (editingId !== null) {
                updateMolecule(editingId, name, xyz);
            } else {
                addMolecule(name, xyz);
            }
            dialog.close();
        }
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        const saved = localStorage.getItem('theme');
        if (saved === 'auto' || !saved) {
            updateViewerBackground();
        }
    });
}

function init() {
    initTheme();
    initViewer();
    initEventListeners();

    sampleMolecules.forEach(mol => {
        addMolecule(mol.name, mol.xyz);
    });
}

document.addEventListener('DOMContentLoaded', init);
