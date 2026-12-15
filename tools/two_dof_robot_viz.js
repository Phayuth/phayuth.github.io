const ntSansFont = getComputedStyle(document.documentElement).getPropertyValue('--nt-font-sans').trim();

const state = {
    lengths: [1, 1],
    target: [1, 1],
    q: [0, 0],
    branch: 1
};

const plotLayout = {
    paper_bgcolor: 'white',
    plot_bgcolor: 'rgba(240, 240, 240, 0.5)',
    margin: { l: 55, r: 20, t: 20, b: 50 },
    font: { family: ntSansFont, size: 12, color: '#333' },
    showlegend: true
};

function wrapToPi(angle) {
    return ((angle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
}

function forwardKinematics(q, lengths = state.lengths) {
    const [q1, q2] = q;
    const [l1, l2] = lengths;
    return [
        l1 * Math.cos(q1) + l2 * Math.cos(q1 + q2),
        l1 * Math.sin(q1) + l2 * Math.sin(q1 + q2)
    ];
}

function clipTarget(target) {
    const [l1, l2] = state.lengths;
    const radius = Math.hypot(...target);
    const minimum = Math.abs(l1 - l2);
    const maximum = l1 + l2;
    const clippedRadius = Math.min(maximum, Math.max(minimum, radius));
    const angle = radius < 1e-9 ? 0 : Math.atan2(target[1], target[0]);
    return [clippedRadius * Math.cos(angle), clippedRadius * Math.sin(angle)];
}

function solveIK() {
    const [l1, l2] = state.lengths;
    const [x, y] = state.target;
    const radiusSquared = x * x + y * y;
    const cosine = (radiusSquared - l1 * l1 - l2 * l2) / (2 * l1 * l2);
    if (cosine < -1 - 1e-9 || cosine > 1 + 1e-9) return {};
    const q2Magnitude = Math.acos(Math.max(-1, Math.min(1, cosine)));
    const solutions = {};
    [1, -1].forEach(branch => {
        const q2 = branch * q2Magnitude;
        const q1 = Math.atan2(y, x) - Math.atan2(l2 * Math.sin(q2), l1 + l2 * Math.cos(q2));
        solutions[branch] = [wrapToPi(q1), wrapToPi(q2)];
    });
    return solutions;
}

function findTorusConfigurations(q, limit = 2 * Math.PI) {
    const wrapped = q.map(wrapToPi);
    const configurations = [];
    const shifts = [-2 * Math.PI, 0, 2 * Math.PI];
    shifts.forEach(q1Shift => shifts.forEach(q2Shift => {
        const configuration = [wrapped[0] + q1Shift, wrapped[1] + q2Shift];
        const isInLimit = configuration.every(value => value >= -limit && value <= limit);
        if (isInLimit) configurations.push(configuration);
    }));
    return configurations;
}

function configurationPoints(q = state.q) {
    const [q1, q2] = q;
    const [l1, l2] = state.lengths;
    const p1 = [l1 * Math.cos(q1), l1 * Math.sin(q1)];
    const p2 = [p1[0] + l2 * Math.cos(q1 + q2), p1[1] + l2 * Math.sin(q1 + q2)];
    return [[0, p1[0], p2[0]], [0, p1[1], p2[1]]];
}

function updateStatus(message, error = false) {
    const status = document.getElementById('status');
    status.textContent = message;
    status.className = `status ${error ? 'error' : 'ready'}`;
}

function drawWorkspace() {
    const [l1, l2] = state.lengths;
    const maximum = l1 + l2;
    const minimum = Math.abs(l1 - l2);
    const theta = Array.from({ length: 181 }, (_, i) => (2 * Math.PI * i) / 180);
    const outerX = theta.map(value => maximum * Math.cos(value));
    const outerY = theta.map(value => maximum * Math.sin(value));
    const innerX = theta.map(value => minimum * Math.cos(value));
    const innerY = theta.map(value => minimum * Math.sin(value));
    const [robotX, robotY] = configurationPoints();
    const traces = [
        { x: outerX.concat(innerX.slice().reverse()), y: outerY.concat(innerY.slice().reverse()), fill: 'toself', fillcolor: 'rgba(33, 150, 243, 0.12)', line: { color: '#2196F3', width: 1 }, name: 'Reachable workspace', mode: 'lines' },
        { x: robotX, y: robotY, mode: 'lines+markers', line: { color: '#4CAF50', width: 4 }, marker: { size: 9 }, name: 'Robot' },
        { x: [robotX[2]], y: [robotY[2]], mode: 'markers', marker: { color: '#111', size: 7 }, name: 'End effector' }
    ];
    const layout = { ...plotLayout, xaxis: { title: 'x', range: [-maximum - 0.25, maximum + 0.25], zeroline: true }, yaxis: { title: 'y', range: [-maximum - 0.25, maximum + 0.25], scaleanchor: 'x', scaleratio: 1, zeroline: true }, legend: { orientation: 'h', y: -0.18 } };
    Plotly.react(document.getElementById('workspacePlot'), traces, layout, { responsive: true, displaylogo: false, modeBarButtonsToRemove: ['lasso2d', 'select2d'] });
}

function drawCspace() {
    const solutions = solveIK();
    const cspaceLimit = 2 * Math.PI;
    const cspacePadding = 0.25;
    const traces = [1, -1].map(branch => ({
        x: solutions[branch] ? findTorusConfigurations(solutions[branch], cspaceLimit).map(configuration => configuration[0]) : [],
        y: solutions[branch] ? findTorusConfigurations(solutions[branch], cspaceLimit).map(configuration => configuration[1]) : [],
        mode: 'markers',
        name: `Elbow branch ${branch > 0 ? '+' : '-'}1 (torus)`,
        marker: {
            size: 10,
            color: branch === state.branch ? (branch > 0 ? '#00AEEF' : '#F57C00') : '#9AA3AD',
            opacity: branch === state.branch ? 1 : 0.35
        }
    }));
    traces.push({ x: [state.q[0]], y: [state.q[1]], mode: 'markers', name: 'Configuration', marker: { symbol: 'circle-open', size: 11, color: '#F44336', line: { color: '#F44336', width: 2 } } });
    const layout = {
        ...plotLayout,
        xaxis: { title: 'q1 [rad]', range: [-cspaceLimit - cspacePadding, cspaceLimit + cspacePadding], zeroline: true },
        yaxis: { title: 'q2 [rad]', range: [-cspaceLimit - cspacePadding, cspaceLimit + cspacePadding], zeroline: true, scaleanchor: 'x', scaleratio: 1 },
        shapes: [
            { type: 'rect', xref: 'x', yref: 'y', x0: -cspaceLimit, x1: cspaceLimit, y0: -cspaceLimit, y1: cspaceLimit, line: { color: '#999', width: 2 }, fillcolor: 'rgba(0, 0, 0, 0)' },
            { type: 'rect', xref: 'x', yref: 'y', x0: -Math.PI, x1: Math.PI, y0: -Math.PI, y1: Math.PI, line: { color: '#555', width: 2, dash: 'dash' }, fillcolor: 'rgba(0, 0, 0, 0)' }
        ],
        annotations: [
            { x: -cspaceLimit, y: -cspaceLimit, xref: 'x', yref: 'y', text: '[-2pi, 2pi]', showarrow: false, xanchor: 'left', yanchor: 'bottom', xshift: 8, yshift: 8, font: { color: '#666', size: 11 } },
            { x: -Math.PI, y: -Math.PI, xref: 'x', yref: 'y', text: '[-pi, pi]', showarrow: false, xanchor: 'left', yanchor: 'bottom', xshift: 8, yshift: 8, font: { color: '#444', size: 11 } }
        ],
        legend: { orientation: 'h', y: -0.18 }
    };
    Plotly.react(document.getElementById('cspacePlot'), traces, layout, { responsive: true, displaylogo: false });
}

function updateSliders() {
    state.q.forEach((value, index) => {
        document.getElementById(`q${index + 1}`).value = value;
        document.getElementById(`q${index + 1}Value`).textContent = value.toFixed(2);
    });
    state.lengths.forEach((value, index) => {
        document.getElementById(`l${index + 1}Value`).textContent = value.toFixed(2);
    });
    document.getElementById('branchSelect').value = state.branch;
}

function updateBranchFromConfiguration() {
    if (Math.abs(state.q[1]) > 1e-9) {
        state.branch = state.q[1] > 0 ? 1 : -1;
    }
}

function redraw(message) {
    updateBranchFromConfiguration();
    updateSliders();
    drawWorkspace();
    drawCspace();
    if (message) updateStatus(message);
}

function applyBranch(message) {
    const solutions = solveIK();
    if (!solutions[state.branch]) {
        updateStatus(`No solutions are available on IK branch ${state.branch > 0 ? '+1' : '-1'}.`, true);
        return;
    }
    state.q = solutions[state.branch];
    redraw(message);
}

document.addEventListener('DOMContentLoaded', () => {
    ['q1', 'q2'].forEach((id, index) => document.getElementById(id).addEventListener('input', event => {
        state.q[index] = Number(event.target.value);
        state.target = forwardKinematics(state.q);
        redraw('Configuration updated from the joint sliders.');
    }));
    document.getElementById('branchSelect').addEventListener('change', event => {
        state.branch = Number(event.target.value);
        applyBranch(`Selected IK branch ${state.branch > 0 ? '+1' : '-1'}.`);
    });
    ['l1', 'l2'].forEach((id, index) => document.getElementById(id).addEventListener('input', event => {
        state.lengths[index] = Number(event.target.value);
        state.target = clipTarget(state.target);
        applyBranch('Link length changed; selected IK configuration updated.');
    }));
    redraw();
});
