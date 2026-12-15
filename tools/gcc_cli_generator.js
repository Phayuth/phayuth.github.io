const flagReference = [
    ["-ansi", "Language", "Enable strict ANSI C mode."],
    ["-std=c17", "Language", "Select the C language standard."],
    ["-std=c++20", "Language", "Select the C++ language standard."],
    ["-DNAME=value", "Preprocessor", "Define a preprocessor macro."],
    ["-UNAME", "Preprocessor", "Undefine a preprocessor macro."],
    ["-include file", "Preprocessor", "Process a file before the source file."],
    ["-I dir", "Preprocessor", "Add a directory to the header search path."],
    ["-MMD", "Dependencies", "Generate user header dependency files."],
    ["-E", "Output", "Preprocess only; do not compile or link."],
    ["-S", "Output", "Compile to assembly; do not assemble or link."],
    ["-c", "Output", "Compile or assemble without linking."],
    ["-o file", "Output", "Write output to the specified file."],
    ["-O0", "Optimization", "Disable optimization."],
    ["-O2", "Optimization", "Optimize for performance without size tradeoffs."],
    ["-O3", "Optimization", "Aggressively optimize for performance."],
    ["-Os", "Optimization", "Optimize for size."],
    ["-Ofast", "Optimization", "Enable optimizations that may violate standards."],
    ["-Og", "Optimization", "Optimize debugging experience."],
    ["-Wall", "Warnings", "Enable a broad set of useful warnings."],
    ["-Wextra", "Warnings", "Enable extra warning diagnostics."],
    ["-Wpedantic", "Warnings", "Issue warnings for strict ISO violations."],
    ["-Werror", "Warnings", "Treat warnings as errors."],
    ["-Wshadow", "Warnings", "Warn when a local variable shadows another."],
    ["-Wconversion", "Warnings", "Warn about implicit type conversions."],
    ["-g", "Debugging", "Generate debugging information for GDB."],
    ["-fno-omit-frame-pointer", "Debugging", "Keep frame pointers for profiling."],
    ["-fsanitize=address", "Debugging", "Detect memory errors at runtime."],
    ["-fsanitize=undefined", "Debugging", "Detect undefined behavior at runtime."],
    ["-fPIC", "Code generation", "Generate position-independent code."],
    ["-pthread", "Code generation", "Enable POSIX threads for compile and link."],
    ["-fopenmp", "Code generation", "Enable OpenMP directives and runtime."],
    ["-march=native", "Target", "Optimize for the host CPU."],
    ["-mtune=native", "Target", "Tune instruction scheduling for the host CPU without changing the ISA target."],
    ["-m32", "Target", "Generate 32-bit code."],
    ["-m64", "Target", "Generate 64-bit code."],
    ["-mavx", "Target", "Enable Intel AVX instruction generation."],
    ["-mavx2", "Target", "Enable AVX2 integer and floating-point instructions."],
    ["-mfma", "Target", "Enable fused multiply-add instructions."],
    ["-msse4.2", "Target", "Enable SSE4.2 instruction generation."],
    ["-mbmi2", "Target", "Enable BMI2 bit-manipulation instructions."],
    ["-mpopcnt", "Target", "Enable the population-count instruction."],
    ["-mavx512f", "Target", "Enable foundational AVX-512 instructions."],
    ["-flto", "Performance", "Optimize across source files at link time; compile and link with LTO."],
    ["-fno-plt", "Performance", "Reduce overhead for calls through shared libraries."],
    ["-fomit-frame-pointer", "Performance", "Free a register by omitting frame pointers; complicates stack traces."],
    ["-funroll-loops", "Performance", "Unroll loops when GCC estimates it will improve performance."],
    ["-finline-functions", "Performance", "Inline functions more aggressively than the optimization level alone."],
    ["-ftree-vectorize", "Performance", "Enable automatic loop vectorization."],
    ["-fvect-cost-model=dynamic", "Performance", "Use runtime-aware heuristics for vectorization."],
    ["-falign-functions=32", "Performance", "Align function entry points for instruction fetch."],
    ["-ffast-math", "Performance", "Allow floating-point optimizations that can change IEEE behavior."],
    ["-fno-math-errno", "Performance", "Avoid setting errno in math functions where supported."],
    ["-fno-semantic-interposition", "Performance", "Allow more optimization of internal calls in shared objects."],
    ["-fprofile-generate", "Performance", "Instrument a build to collect runtime profile data."],
    ["-fprofile-use", "Performance", "Use collected profile data to guide optimization."],
    ["-fprofile-dir=dir", "Performance", "Store or read profile data from a selected directory."],
    ["-L dir", "Linking", "Add a directory to the library search path."],
    ["-l library", "Linking", "Link against a library."],
    ["-shared", "Linking", "Create a shared library."],
    ["-static", "Linking", "Prefer static libraries when linking."],
    ["-Wl,option", "Linking", "Pass a comma-separated option to the linker."],
    ["-rdynamic", "Linking", "Add symbols to the dynamic symbol table."],
    ["-v", "Diagnostics", "Print compiler version and commands."],
    ["-###", "Diagnostics", "Show commands without executing them."],
    ["-save-temps", "Diagnostics", "Keep intermediate preprocessed and assembly files."],
    ["-pipe", "Diagnostics", "Use pipes rather than temporary files."],
    ["-Winvalid-pch", "Diagnostics", "Warn when a precompiled header is ignored."]
];

const controls = document.querySelectorAll("input, select");
const commandOutput = document.getElementById("commandOutput");
const status = document.getElementById("status");

function shellQuote(value) {
    return /\s|["'`$\\]/.test(value) ? `"${value.replace(/(["\\$`])/g, "\\$1")}"` : value;
}

function words(value) {
    return value.trim().split(/\s+/).filter(Boolean).map(shellQuote);
}

function selectedValues(select) {
    return Array.from(select.selectedOptions).map(option => option.value);
}

function buildCommand() {
    const get = id => document.getElementById(id);
    const command = [get("compiler").value];
    const standard = get("standard").value;
    const optimization = get("optimization").value.split(" ")[0];
    const architecture = get("architecture").value;
    const sources = words(get("sources").value);

    if (standard) command.push(`-std=${standard}`);
    if (optimization) command.push(optimization);
    command.push(...selectedValues(get("warnings")));
    [["debug", "-g"], ["compileOnly", "-c"], ["shared", "-shared"], ["pic", "-fPIC"],
        ["pipe", "-pipe"], ["verbose", "-v"], ["dependencies", "-MMD"]].forEach(([id, flag]) => {
        if (get(id).checked) command.push(flag);
    });
    if (get("sanitizer").value) command.push(get("sanitizer").value);
    if (architecture) command.push(architecture);
    command.push(...selectedValues(get("cpuFeatures")));
    command.push(...selectedValues(get("performanceFlags")));
    if (get("profileMode").value) {
        command.push(get("profileMode").value);
        if (get("profilePath").value.trim()) {
            command.push(`-fprofile-dir=${shellQuote(get("profilePath").value.trim())}`);
        }
    }
    words(get("includeDirs").value).forEach(directory => command.push("-I", directory));
    words(get("libraryDirs").value).forEach(directory => command.push("-L", directory));
    command.push(...sources);
    if (get("output").value.trim()) command.push("-o", shellQuote(get("output").value.trim()));
    words(get("libraries").value).forEach(library => command.push(`-l${library}`));
    words(get("linkerFlags").value).forEach(flag => command.push(`-Wl,${flag}`));
    command.push(...words(get("extraFlags").value));
    commandOutput.value = command.join(" ");
    status.classList.remove("warning");
    if (!sources.length) {
        status.textContent = "Add at least one input source file.";
        status.classList.add("warning");
    } else if (get("compileOnly").checked && get("shared").checked) {
        status.textContent = "Compile only and shared library modes are usually used separately.";
        status.classList.add("warning");
    } else {
        status.textContent = "";
    }
}

function populateReferenceTable() {
    const query = document.getElementById("flagSearch").value.toLowerCase();
    const table = document.getElementById("flagTable");
    table.replaceChildren();
    flagReference
        .filter(([flag, category, description]) => `${flag} ${category} ${description}`.toLowerCase().includes(query))
        .forEach(([flag, category, description]) => {
            const row = document.createElement("tr");
            row.innerHTML = `<td><code>${flag}</code></td><td>${category}</td><td>${description}</td>`;
            const action = document.createElement("td");
            const button = document.createElement("button");
            button.type = "button";
            button.className = "gcc-add";
            button.textContent = "Add";
            button.addEventListener("click", () => {
                const extra = document.getElementById("extraFlags");
                extra.value = `${extra.value.trim()} ${flag.split(" ")[0]}`.trim();
                buildCommand();
                extra.focus();
            });
            action.appendChild(button);
            row.appendChild(action);
            table.appendChild(row);
        });
}

controls.forEach(control => control.addEventListener("input", buildCommand));
controls.forEach(control => control.addEventListener("change", buildCommand));
document.getElementById("flagSearch").addEventListener("input", populateReferenceTable);
document.querySelectorAll("[data-preset]").forEach(button => {
    button.addEventListener("click", () => {
        const preset = button.dataset.preset;
        const setChecked = (id, checked) => {
            document.getElementById(id).checked = checked;
        };
        document.getElementById("optimization").value = preset === "debug" ? "-Og (debug)" :
            preset === "performance" ? "-O3" : "-O2";
        document.getElementById("output").value = preset === "shared" ? "libmain.so" : "main";
        document.getElementById("architecture").value = preset === "performance" ? "-march=native" : "";
        setChecked("debug", preset === "debug");
        setChecked("compileOnly", false);
        setChecked("shared", preset === "shared");
        setChecked("pic", preset === "shared");
        setChecked("dependencies", preset !== "shared");
        document.getElementById("sanitizer").value = preset === "debug" ? "-fsanitize=address" : "";
            document.getElementById("profileMode").value = "";
            document.getElementById("profilePath").value = "";
        Array.from(document.getElementById("performanceFlags").options).forEach(option => {
            option.selected = preset === "performance";
        });
        buildCommand();
        status.textContent = `${button.textContent} preset applied.`;
    });
});
document.getElementById("copyCommand").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(commandOutput.value);
        status.textContent = "Command copied to clipboard.";
    } catch (error) {
        commandOutput.select();
        status.textContent = "Select the command and copy it manually.";
    }
});
document.getElementById("resetCommand").addEventListener("click", () => {
    document.getElementById("compiler").value = "gcc";
    document.getElementById("standard").value = "";
    document.getElementById("sources").value = "main.c";
    document.getElementById("output").value = "main";
    document.getElementById("optimization").value = "-O2";
    document.getElementById("architecture").value = "";
    Array.from(document.getElementById("cpuFeatures").options).forEach(option => {
        option.selected = false;
    });
    Array.from(document.getElementById("performanceFlags").options).forEach(option => {
        option.selected = false;
    });
    document.getElementById("sanitizer").value = "";
    document.getElementById("profileMode").value = "";
    document.getElementById("profilePath").value = "";
    ["includeDirs", "libraryDirs", "libraries", "linkerFlags", "extraFlags"].forEach(id => {
        document.getElementById(id).value = "";
    });
    ["debug", "compileOnly", "shared", "pic", "pipe", "verbose", "dependencies"].forEach(id => {
        document.getElementById(id).checked = false;
    });
    document.getElementById("warnings").selectedIndex = -1;
    ["-Wall", "-Wextra"].forEach(flag => {
        const option = Array.from(document.getElementById("warnings").options).find(item => item.value === flag);
        if (option) option.selected = true;
    });
    document.getElementById("flagSearch").value = "";
    populateReferenceTable();
    status.textContent = "";
    buildCommand();
});

populateReferenceTable();
buildCommand();