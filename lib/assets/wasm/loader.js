;
__d("flipperApi", [], (function(t, n, r, o, a, i) {
  var e = (function() {
    function e2(e3, t3, n2) {
      this.pluginId = e3, this.methodId = t3, this.$1 = n2;
    }
    var t2 = e2.prototype;
    return t2.success = function(t3) {
    }, t2.error = function(t3) {
    }, e2;
  })(), l = (function() {
    function t2(e2, t3) {
      this.pluginId = e2, this.$1 = t3;
    }
    var n2 = t2.prototype;
    return n2.send = function(t3, n3) {
      this.$1.sendData(this.pluginId, t3, n3);
    }, n2.receive = function(n3, r2) {
      var t3 = this;
      this.$1.subscribe(this.pluginId, n3, function(o2) {
        r2(o2, new e(t3.pluginId, n3, t3.$1));
      });
    }, t2;
  })(), s = (function() {
    function e2(e3) {
      this.id = e3;
    }
    var t2 = e2.prototype;
    return t2.onConnect = function(t3) {
      this.$1 = t3;
    }, t2.onDisconnect = function() {
      this.$1 = null;
    }, t2.getConnection = function() {
      return this.$1;
    }, e2;
  })(), u = (function() {
    function e2(e3) {
      this.$2 = false, this.plugins = /* @__PURE__ */ new Map(), this.$1 = e3, this.$1.setClient(this);
    }
    var t2 = e2.prototype;
    return t2.addPlugin = function(t3) {
      this.$2 && t3.onConnect(new l(t3.id, this.$1)), this.plugins.set(t3.id, t3);
    }, t2.getPlugin = function(t3) {
      return this.plugins.get(t3);
    }, t2.onConnect = function() {
      var e3 = this;
      this.$2 || (this.$2 = true, Array.from(this.plugins.values()).map(function(t3) {
        return t3.onConnect(new l(t3.id, e3.$1));
      }));
    }, t2.onDisconnect = function() {
      this.$2 = false, Array.from(this.plugins.values()).map(function(e3) {
        return e3.onDisconnect();
      });
    }, t2.start = function(t3) {
      this.$1.registerPlugins(Array.from(this.plugins.keys())), this.$1.start(t3);
    }, t2.stop = function() {
      this.$1.stop();
    }, e2;
  })();
  i.FlipperConnection = l, i.FlipperPlugin = s, i.FlipperClient = u;
}), 66);
__d("FlipperCometDevToolsImpl", ["flipperApi"], (function(t, n, r, o, a, i, l) {
  var e = (function() {
    function e2() {
      this.$1 = /* @__PURE__ */ new Map(), this.$2 = /* @__PURE__ */ new Map(), this.$3 = [], this.$4 = null;
    }
    var t2 = e2.prototype;
    return t2.registerPlugins = function(t3) {
      this.$3 = t3;
    }, t2.start = function(t3) {
    }, t2.stop = function() {
    }, t2.setClient = function(t3) {
      this.$4 = t3;
    }, t2.sendData = function(t3, n2, r2) {
      var e3 = this.$2.get(t3);
      e3 && e3(n2, r2);
    }, t2.subscribe = function(t3, n2, r2) {
      this.$1.set(t3 + n2, r2);
    }, t2.onConnect = function() {
      var e3;
      (e3 = this.$4) == null || e3.onConnect();
    }, t2.onDisconect = function() {
      var e3;
      (e3 = this.$4) == null || e3.onDisconnect();
    }, t2.isAvailable = function() {
      return true;
    }, t2.processMessageToPlugin = function(t3, n2, r2) {
      var e3 = this.$1.get(t3 + n2);
      e3 && e3(r2);
    }, t2.subscribeToMessagesFromPlugin = function(t3, n2) {
      this.$2.set(t3, n2);
    }, e2;
  })(), s = new e(), u = new (o("flipperApi")).FlipperClient(s);
  u.start("WWW"), l.flipperBridge = s, l.flipperClient = u;
}), 98);
__d("WAWebVoipWebWasmLoader", ["Promise", "WAWebVoipWebWasmWorkerResource", "WorkerBundleResource", "WorkerClient", "WorkerMessagePort", "bx"], (function(t, n, r, o, a, i, l) {
  var e = ["type", "__name"], s, u, c = r("bx").getURL(r("bx")("32180"), { cacheBreaker: "1764839515032" }), d = (function() {
    var t2 = typeof document != "undefined" && document.currentScript ? document.currentScript.src : void 0;
    return function(a2) {
      var i2 = this;
      a2 === void 0 && (a2 = {});
      function l2() {
        return W.buffer != z.buffer && ne(), z;
      }
      function d2() {
        return W.buffer != z.buffer && ne(), j;
      }
      function m() {
        return W.buffer != z.buffer && ne(), K;
      }
      function p() {
        return W.buffer != z.buffer && ne(), Q;
      }
      function _() {
        return W.buffer != z.buffer && ne(), X;
      }
      function f() {
        return W.buffer != z.buffer && ne(), Y;
      }
      function g() {
        return W.buffer != z.buffer && ne(), J;
      }
      function h() {
        return W.buffer != z.buffer && ne(), te;
      }
      var y = a2, C, b;
      y.ready = new (u || (u = n("Promise")))(function(e2, t3) {
        C = e2, b = t3;
      }), ["_malloc", "_free", "__emscripten_thread_init", "__emscripten_thread_exit", "__emscripten_thread_crashed", "__emscripten_thread_mailbox_await", "__emscripten_tls_init", "_pthread_self", "checkMailbox", "establishStackSpace", "invokeEntryPoint", "PThread", "getExceptionMessage", "___get_exception_message", "_on_call_event_js", "_get_persistent_directory_path_js", "_get_random_bytes_js", "_hkdf_extract_and_expand_js", "_hmac_sha256_create_js", "_is_participant_known_contact_js", "_renderVideoFrame_js", "_sendSignalingXMPP_js", "_call_sendto", "_fflush", "_call_init_capture_driver_js", "_call_start_capture_js", "_call_stop_capture_js", "_call_init_playback_driver_js", "_call_start_playback_js", "_call_stop_playback_js", "_call_start_desktop_capture_js", "_call_stop_desktop_capture_js", "_call_start_video_capture_js", "_call_stop_video_capture_js", "_loggingCallback_js", "__embind_initialize_bindings", "___indirect_function_table", "__emscripten_check_mailbox", "___start_em_js", "___stop_em_js", "onRuntimeInitialized"].forEach(function(e2) {
        Object.getOwnPropertyDescriptor(y.ready, e2) || Object.defineProperty(y.ready, e2, { get: function() {
          return ke("You are getting " + e2 + " on the Promise object, instead of the instance. Use .then() to get called back with the instance, see the MODULARIZE docs in src/settings.js");
        }, set: function() {
          return ke("You are setting " + e2 + " on the Promise object, instead of the instance. Use .then() to get called back with the instance, see the MODULARIZE docs in src/settings.js");
        } });
      });
      var v = Object.assign({}, y), S = [], R = "./this.program", L = function(t3, n2) {
        throw n2;
      }, E = typeof window == "object", k = typeof importScripts == "function", I = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string", T = !E && !I && !k;
      if (y.ENVIRONMENT) throw new Error("Module.ENVIRONMENT has been deprecated. To force the environment, use the ENVIRONMENT compile-time option (for example, -sENVIRONMENT=web or -sENVIRONMENT=node)");
      var D = y.ENVIRONMENT_IS_PTHREAD || false, x = "";
      function $(e2) {
        return y.locateFile ? y.locateFile(e2, x) : x + e2;
      }
      var P, N, M, w;
      if (T) {
        if (typeof process == "object" && typeof n == "function" || typeof window == "object" || typeof importScripts == "function") throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");
        typeof read != "undefined" && (P = read), M = function(t3) {
          if (typeof readbuffer == "function") return new Uint8Array(readbuffer(t3));
          var e2 = read(t3, "binary");
          return G(typeof e2 == "object"), e2;
        }, N = function(t3, n2, r2) {
          setTimeout(function() {
            return n2(M(t3));
          });
        }, typeof clearTimeout == "undefined" && (globalThis.clearTimeout = function(e2) {
        }), typeof setTimeout == "undefined" && (globalThis.setTimeout = function(e2) {
          return typeof e2 == "function" ? e2() : ke();
        }), typeof scriptArgs != "undefined" ? S = scriptArgs : typeof arguments != "undefined" && (S = arguments), typeof quit == "function" && (L = function(t3, n2) {
          throw setTimeout(function() {
            if (!(n2 instanceof pt)) {
              var e2 = n2;
              n2 && typeof n2 == "object" && n2.stack && (e2 = [n2, n2.stack]), F("exiting due to exception: " + e2);
            }
            quit(t3);
          }), n2;
        }), typeof print != "undefined" && (typeof console == "undefined" && (console = {}), console.log = print, console.warn = console.error = typeof printErr != "undefined" ? printErr : print);
      } else if (E || k) {
        if (k ? x = self.location.href : typeof document != "undefined" && document.currentScript && (x = document.currentScript.src), t2 && (x = t2), x.indexOf("blob:") !== 0 ? x = x.substr(0, x.replace(/[?#].*/, "").lastIndexOf("/") + 1) : x = "", !(typeof window == "object" || typeof importScripts == "function")) throw new Error("not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)");
        P = function(t3) {
          var e2 = new XMLHttpRequest();
          return e2.open("GET", t3, false), e2.send(null), e2.responseText;
        }, k && (M = function(t3) {
          var e2 = new XMLHttpRequest();
          return e2.open("GET", t3, false), e2.responseType = "arraybuffer", e2.send(null), new Uint8Array(e2.response);
        }), N = function(t3, n2, r2) {
          var e2 = new XMLHttpRequest();
          e2.open("GET", t3, true), e2.responseType = "arraybuffer", e2.onload = function() {
            if (e2.status == 200 || e2.status == 0 && e2.response) {
              n2(e2.response);
              return;
            }
            r2();
          }, e2.onerror = r2, e2.send(null);
        }, w = function(t3) {
          return document.title = t3;
        };
      } else throw new Error("environment detection error");
      var A = y.print || console.log.bind(console), F = y.printErr || console.error.bind(console);
      Object.assign(y, v), v = null, Ii(), y.arguments && (S = y.arguments), We("arguments", "arguments_"), y.thisProgram && (R = y.thisProgram), We("thisProgram", "thisProgram"), y.quit && (L = y.quit), We("quit", "quit_"), G(typeof y.memoryInitializerPrefixURL == "undefined", "Module.memoryInitializerPrefixURL option was removed, use Module.locateFile instead"), G(typeof y.pthreadMainPrefixURL == "undefined", "Module.pthreadMainPrefixURL option was removed, use Module.locateFile instead"), G(typeof y.cdInitializerPrefixURL == "undefined", "Module.cdInitializerPrefixURL option was removed, use Module.locateFile instead"), G(typeof y.filePackagePrefixURL == "undefined", "Module.filePackagePrefixURL option was removed, use Module.locateFile instead"), G(typeof y.read == "undefined", "Module.read option was removed (modify read_ in JS)"), G(typeof y.readAsync == "undefined", "Module.readAsync option was removed (modify readAsync in JS)"), G(typeof y.readBinary == "undefined", "Module.readBinary option was removed (modify readBinary in JS)"), G(typeof y.setWindowTitle == "undefined", "Module.setWindowTitle option was removed (modify setWindowTitle in JS)"), G(typeof y.TOTAL_MEMORY == "undefined", "Module.TOTAL_MEMORY has been renamed Module.INITIAL_MEMORY"), We("asm", "wasmExports"), We("read", "read_"), We("readAsync", "readAsync"), We("readBinary", "readBinary"), We("setWindowTitle", "setWindowTitle"), G(E || k || I, "Pthreads do not work in this environment yet (need Web Workers, or an alternative to them)"), G(!I, "node environment detected but not enabled at build time.  Add 'node' to `-sENVIRONMENT` to enable."), G(!T, "shell environment detected but not enabled at build time.  Add 'shell' to `-sENVIRONMENT` to enable.");
      var O;
      y.wasmBinary && (O = y.wasmBinary), We("wasmBinary", "wasmBinary");
      var B = y.noExitRuntime || true;
      We("noExitRuntime", "noExitRuntime"), typeof WebAssembly != "object" && ke("no native wasm support detected");
      var W, q, U, V = false, H;
      function G(e2, t3) {
        e2 || ke("Assertion failed" + (t3 ? ": " + t3 : ""));
      }
      var z, j, K, Q, X, Y, J, Z, ee, te;
      function ne() {
        var e2 = W.buffer;
        y.HEAP8 = z = new Int8Array(e2), y.HEAP16 = K = new Int16Array(e2), y.HEAP32 = X = new Int32Array(e2), y.HEAPU8 = j = new Uint8Array(e2), y.HEAPU16 = Q = new Uint16Array(e2), y.HEAPU32 = Y = new Uint32Array(e2), y.HEAPF32 = J = new Float32Array(e2), y.HEAPF64 = te = new Float64Array(e2), y.HEAP64 = Z = new BigInt64Array(e2), y.HEAPU64 = ee = new BigUint64Array(e2);
      }
      G(!y.STACK_SIZE, "STACK_SIZE can no longer be set at runtime.  Use -sSTACK_SIZE at link time"), G(typeof Int32Array != "undefined" && typeof Float64Array != "undefined" && Int32Array.prototype.subarray != null && Int32Array.prototype.set != null, "JS engine does not provide full typed array support");
      var re = y.INITIAL_MEMORY || 16777216;
      if (We("INITIAL_MEMORY", "INITIAL_MEMORY"), G(re >= 10485760, "INITIAL_MEMORY should be larger than STACK_SIZE, was " + re + "! (STACK_SIZE=10485760)"), D) W = y.wasmMemory;
      else if (y.wasmMemory) W = y.wasmMemory;
      else if (W = new WebAssembly.Memory({ initial: re / 65536, maximum: 2147483648 / 65536, shared: true }), !(W.buffer instanceof SharedArrayBuffer)) throw F("requested a shared WebAssembly.Memory but the returned buffer is not a SharedArrayBuffer, indicating that while the browser has SharedArrayBuffer it does not have WebAssembly threads support - you may need to set a flag"), I && F("(on node you may need: --experimental-wasm-threads --experimental-wasm-bulk-memory and/or recent version)"), Error("bad memory");
      ne(), re = W.buffer.byteLength, G(re % 65536 === 0);
      var oe;
      function ae() {
        var e2 = Qi();
        G((e2 & 3) == 0), e2 == 0 && (e2 += 4), f()[e2 >> 2] = 34821223, f()[e2 + 4 >> 2] = 2310721022, f()[0] = 1668509029;
      }
      function ie() {
        if (!V) {
          var e2 = Qi();
          e2 == 0 && (e2 += 4);
          var t3 = f()[e2 >> 2], n2 = f()[e2 + 4 >> 2];
          (t3 != 34821223 || n2 != 2310721022) && ke("Stack overflow! Stack cookie has been overwritten at " + Jt(e2) + ", expected hex dwords 0x89BACDFE and 0x2135467, but received " + Jt(n2) + " " + Jt(t3)), f()[0] != 1668509029 && ke("Runtime error: The application has corrupted its heap memory area (address zero)!");
        }
      }
      (function() {
        var e2 = new Int16Array(1), t3 = new Int8Array(e2.buffer);
        if (e2[0] = 25459, t3[0] !== 115 || t3[1] !== 99) throw "Runtime error: expected the system to be little-endian! (Run with -sSUPPORT_BIG_ENDIAN to bypass)";
      })();
      var le = [], se = [], ue = [], ce = false, de = 0;
      function me() {
        return B || de > 0;
      }
      function pe() {
        if (G(!D), y.preRun) for (typeof y.preRun == "function" && (y.preRun = [y.preRun]); y.preRun.length; ) ge(y.preRun.shift());
        tn(le);
      }
      function _e() {
        G(!ce), ce = true, !D && (ie(), !y.noFSInit && !zt.init.initialized && zt.init(), zt.ignorePermissions = false, $t.init(), tn(se));
      }
      function fe() {
        if (ie(), !D) {
          if (y.postRun) for (typeof y.postRun == "function" && (y.postRun = [y.postRun]); y.postRun.length; ) ye(y.postRun.shift());
          tn(ue);
        }
      }
      function ge(e2) {
        le.unshift(e2);
      }
      function he(e2) {
        se.unshift(e2);
      }
      function ye(e2) {
        ue.unshift(e2);
      }
      G(Math.imul, "This browser does not support Math.imul(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill"), G(Math.fround, "This browser does not support Math.fround(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill"), G(Math.clz32, "This browser does not support Math.clz32(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill"), G(Math.trunc, "This browser does not support Math.trunc(), build with LEGACY_VM_SUPPORT or POLYFILL_OLD_MATH_FUNCTIONS to add in a polyfill");
      var Ce = 0, be = null, ve = null, Se = {};
      function Re(e2) {
        for (var t3 = e2; ; ) {
          if (!Se[e2]) return e2;
          e2 = t3 + Math.random();
        }
      }
      function Le(e2) {
        Ce++, y.monitorRunDependencies && y.monitorRunDependencies(Ce), e2 ? (G(!Se[e2]), Se[e2] = 1, be === null && typeof setInterval != "undefined" && (be = setInterval(function() {
          if (V) {
            clearInterval(be), be = null;
            return;
          }
          var e3 = false;
          for (var t3 in Se) e3 || (e3 = true, F("still waiting on run dependencies:")), F("dependency: " + t3);
          e3 && F("(end of list)");
        }, 1e4))) : F("warning: run dependency added without ID");
      }
      function Ee(e2) {
        if (Ce--, y.monitorRunDependencies && y.monitorRunDependencies(Ce), e2 ? (G(Se[e2]), delete Se[e2]) : F("warning: run dependency removed without ID"), Ce == 0 && (be !== null && (clearInterval(be), be = null), ve)) {
          var t3 = ve;
          ve = null, t3();
        }
      }
      function ke(e2) {
        y.onAbort && y.onAbort(e2), e2 = "Aborted(" + e2 + ")", F(e2), V = true, H = 1;
        var t3 = new WebAssembly.RuntimeError(e2);
        throw b(t3), t3;
      }
      var Ie = "data:application/octet-stream;base64,";
      function Te(e2) {
        return e2.startsWith(Ie);
      }
      function De(e2) {
        return e2.startsWith("file://");
      }
      function xe(e2) {
        return function() {
          G(ce, "native function `" + e2 + "` called before runtime initialization");
          var t3 = q[e2];
          return G(t3, "exported native function `" + e2 + "` not found"), t3.apply(null, arguments);
        };
      }
      var $e = (function(e2) {
        function t3() {
          return e2.apply(this, arguments) || this;
        }
        return babelHelpers.inheritsLoose(t3, e2), t3;
      })(babelHelpers.wrapNativeSuper(Error)), Pe = (function(e2) {
        function t3() {
          return e2.apply(this, arguments) || this;
        }
        return babelHelpers.inheritsLoose(t3, e2), t3;
      })($e), Ne = (function(e2) {
        function t3(t4) {
          var n2;
          n2 = e2.call(this, t4) || this, n2.excPtr = t4;
          var r2 = ln(t4);
          return n2.name = r2[0], n2.message = r2[1], n2;
        }
        return babelHelpers.inheritsLoose(t3, e2), t3;
      })($e), Me = c;
      function we(e2) {
        if (e2 == Me && O) return new Uint8Array(O);
        if (M) return M(e2);
        throw "both async and sync fetching of the wasm failed";
      }
      function Ae(e2) {
        return !O && (E || k) && typeof fetch == "function" ? fetch(e2, { credentials: "same-origin" }).then(function(t3) {
          if (!t3.ok) throw "failed to load wasm binary file at '" + e2 + "'";
          return t3.arrayBuffer();
        }).catch(function() {
          return we(e2);
        }) : (u || (u = n("Promise"))).resolve().then(function() {
          return we(e2);
        });
      }
      function Fe(e2, t3, n2) {
        return Ae(e2).then(function(e3) {
          return WebAssembly.instantiate(e3, t3);
        }).then(function(e3) {
          return e3;
        }).then(n2, function(e3) {
          F("failed to asynchronously prepare wasm: " + e3), De(Me) && F("warning: Loading from a file URI (" + Me + ") is not supported in most browsers. See https://emscripten.org/docs/getting_started/FAQ.html#how-do-i-run-a-local-webserver-for-testing-why-does-my-program-stall-in-downloading-or-preparing"), ke(e3);
        });
      }
      function Oe(e2, t3, n2, r2) {
        return !e2 && typeof WebAssembly.instantiateStreaming == "function" && !Te(t3) && typeof fetch == "function" ? fetch(t3, { credentials: "same-origin" }).then(function(e3) {
          var o2 = WebAssembly.instantiateStreaming(e3, n2);
          return o2.then(r2, function(e4) {
            return F("wasm streaming compile failed: " + e4), F("falling back to ArrayBuffer instantiation"), Fe(t3, n2, r2);
          });
        }) : Fe(t3, n2, r2);
      }
      function Be() {
        var e2 = { env: Ti, wasi_snapshot_preview1: Ti };
        function t3(e3, t4) {
          var n3 = e3.exports;
          return q = n3, cn(q._emscripten_tls_init), oe = q.__indirect_function_table, G(oe, "table not found in wasm exports"), he(q.__wasm_call_ctors), U = t4, Ee("wasm-instantiate"), n3;
        }
        Le("wasm-instantiate");
        var n2 = y;
        function r2(e3) {
          G(y === n2, "the Module object should not be replaced during async compilation - perhaps the order of HTML elements is wrong?"), n2 = null, t3(e3.instance, e3.module);
        }
        if (y.instantiateWasm) try {
          return y.instantiateWasm(e2, t3);
        } catch (e3) {
          F("Module.instantiateWasm callback failed with error: " + e3), b(e3);
        }
        return Oe(O, Me, e2, r2).catch(b), {};
      }
      function We(e2, t3, n2) {
        n2 === void 0 && (n2 = true), Object.getOwnPropertyDescriptor(y, e2) || Object.defineProperty(y, e2, { configurable: true, get: function() {
          var r2 = n2 ? " (the initial value can be provided on Module, but after startup the value is only looked for on a local variable of that name)" : "";
          ke("`Module." + e2 + "` has been replaced by `" + t3 + "`" + r2);
        } });
      }
      function qe(e2) {
        Object.getOwnPropertyDescriptor(y, e2) && ke("`Module." + e2 + "` was supplied but `" + e2 + "` not included in INCOMING_MODULE_JS_API");
      }
      function Ue(e2) {
        return e2 === "FS_createPath" || e2 === "FS_createDataFile" || e2 === "FS_createPreloadedFile" || e2 === "FS_unlink" || e2 === "addRunDependency" || e2 === "FS_createLazyFile" || e2 === "FS_createDevice" || e2 === "removeRunDependency";
      }
      function Ve(e2, t3) {
        typeof globalThis != "undefined" && Object.defineProperty(globalThis, e2, { configurable: true, get: function() {
          dn("`" + e2 + "` is not longer defined by emscripten. " + t3);
        } });
      }
      Ve("buffer", "Please use HEAP8.buffer or wasmMemory.buffer");
      function He(e2) {
        typeof globalThis != "undefined" && !Object.getOwnPropertyDescriptor(globalThis, e2) && Object.defineProperty(globalThis, e2, { configurable: true, get: function() {
          var t3 = "`" + e2 + "` is a library symbol and not included by default; add it to your library.js __deps or to DEFAULT_LIBRARY_FUNCS_TO_INCLUDE on the command line", n2 = e2;
          n2.startsWith("_") || (n2 = "$" + e2), t3 += " (e.g. -sDEFAULT_LIBRARY_FUNCS_TO_INCLUDE='" + n2 + "')", Ue(e2) && (t3 += ". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you"), dn(t3);
        } }), Ge(e2);
      }
      function Ge(e2) {
        Object.getOwnPropertyDescriptor(y, e2) || Object.defineProperty(y, e2, { configurable: true, get: function() {
          var t3 = "'" + e2 + "' was not exported. add it to EXPORTED_RUNTIME_METHODS (see the Emscripten FAQ)";
          Ue(e2) && (t3 += ". Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you"), ke(t3);
        } });
      }
      function ze(e2) {
        console.warn.apply(console, arguments);
      }
      function je(e2, t3) {
        var n2 = t3 ? jt(t3) : "";
        window.WhatsAppVoipWasmWorkerCompatibleCallbacks.onCallEvent({ eventType: e2, userData: "", eventDataJson: n2 });
      }
      function Ke() {
        var e2 = self.WhatsAppVoipWasmWorkerCompatibleCallbacks.getPersistentDirectoryPath();
        if (e2) {
          var t3 = It(e2) + 1, n2 = Ni(t3);
          return Io(e2, n2, t3), n2;
        }
        return null;
      }
      function Qe(e2, t3) {
        if (t3 == null) {
          var n2 = new Error("get_random_bytes_js: rawBytesPtr is null");
          throw n2.stack, n2;
        }
        var r2 = new Uint8Array(e2), o2 = self.crypto.getRandomValues(r2);
        ri(o2, t3);
      }
      function Xe(e2, t3, n2, r2, o2, a3) {
        var i3 = d2(), l3 = Number(t3), s2 = Number(n2), u2 = Number(r2), c2 = Number(o2), m2 = Number(e2), p2 = i3.subarray(l3, l3 + s2), _2 = new ArrayBuffer(s2), f2 = new Uint8Array(_2);
        f2.set(p2);
        var g2 = null;
        if (u2 && c2 > 0) {
          var h2 = i3.subarray(u2, u2 + c2), y2 = new ArrayBuffer(c2), C2 = new Uint8Array(y2);
          C2.set(h2), g2 = C2;
        }
        var b2 = jt(a3), v2 = self.WhatsAppVoipWasmWorkerCompatibleCallbacks.cryptoHkdfExtractWithSaltAndExpand({ key_: f2, salt_: g2, info_: b2, length: m2 }), S2 = new Uint8Array(v2), R2 = Ni(m2);
        return ri(S2, R2), R2;
      }
      function Ye(e2, t3, n2, r2, o2) {
        var a3 = d2(), i3 = Number(e2), l3 = Number(t3), s2 = Number(n2), u2 = Number(r2), c2 = Number(o2), m2 = a3.subarray(i3, i3 + l3), p2 = new ArrayBuffer(m2.length), _2 = new Uint8Array(p2);
        _2.set(m2);
        var f2 = a3.subarray(s2, s2 + u2), g2 = new ArrayBuffer(f2.length), h2 = new Uint8Array(g2);
        h2.set(f2);
        var y2 = self.WhatsAppVoipWasmWorkerCompatibleCallbacks.hmacSha256KeyGenerator({ data_: _2, key_: h2 }), C2 = new Uint8Array(y2), b2 = Ni(c2);
        return ri(C2, b2), b2;
      }
      function Je(e2) {
        var t3 = jt(e2);
        return window.WhatsAppVoipWasmWorkerCompatibleCallbacks.isParticipantKnownContact({ jid: t3 });
      }
      function Ze(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = d2(), c2 = new Uint8Array(n2);
        c2.set(u2.subarray(t3, t3 + n2));
        var m2 = jt(e2);
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks && self.WhatsAppVoipWasmWorkerCompatibleCallbacks.onVideoFrameWasmToJs && self.WhatsAppVoipWasmWorkerCompatibleCallbacks.onVideoFrameWasmToJs({ userJid: m2, frameBuffer: c2.buffer, width: r2, height: o2, orientation: a3, format: i3, timestamp: l3, isKeyFrame: s2 });
      }
      function et(e2, t3, n2, r2) {
        var o2 = d2(), a3 = new Uint8Array(r2);
        a3.set(o2.subarray(n2, n2 + r2));
        var i3 = jt(t3), l3 = jt(e2);
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.onSignalingXmpp({ peerJid: l3, callId: i3, xmlPayload: a3 });
      }
      function tt(e2, t3, n2, r2) {
        var o2 = d2(), a3 = o2.length;
        if (e2 < 0 || e2 >= a3 || t3 < 0 || e2 + t3 > a3) return ERROR(s || (s = babelHelpers.taggedTemplateLiteralLoose(["voip: call_sendto: Invalid buffer access - buf: ", ", len: ", ", heapSize: ", ""])), e2, t3, a3), -1;
        var i3 = o2.subarray(e2, e2 + t3);
        return self.WhatsAppVoipWasmWorkerCompatibleCallbacks.sendDataToRelay({ data: i3, len: t3, ip: jt(n2), port: r2 });
      }
      function nt(e2, t3, n2, r2) {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.initCaptureDriverJS({ sample_rate: e2, channels: t3, bits_per_sample: n2, frames_per_chunk: r2 });
      }
      function rt() {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.startCaptureJS();
      }
      function ot() {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.stopCaptureJS();
      }
      function at(e2, t3, n2, r2) {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.initPlaybackDriverJS({ sample_rate: e2, channels: t3, bits_per_sample: n2, frames_per_chunk: r2 });
      }
      function it() {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.startPlaybackJS();
      }
      function lt() {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.stopPlaybackJS();
      }
      function st(e2, t3, n2) {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.startDesktopCaptureJS({ width: e2, height: t3, max_fps: n2 });
      }
      function ut() {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.stopDesktopCaptureJS();
      }
      function ct(e2, t3, n2, r2) {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.startVideoCaptureJS({ camera_id: jt(e2), width: t3, height: n2, max_fps: r2 });
      }
      function dt() {
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.stopVideoCaptureJS();
      }
      function mt(e2, t3) {
        var n2 = t3 ? jt(t3).trim() : "";
        self.WhatsAppVoipWasmWorkerCompatibleCallbacks.loggingCallback({ level: e2, message: n2 });
      }
      function pt(e2) {
        this.name = "ExitStatus", this.message = "Program terminated with exit(" + e2 + ")", this.status = e2;
      }
      var _t = function(t3) {
        t3.terminate(), t3.removeAllMessageListeners("cmd"), t3.addMessageListener("cmd", function(e2) {
          var n2 = e2.cmd;
          F('received "' + n2 + '" command from terminated worker: ' + t3.workerID);
        });
      };
      function ft(e2) {
        G(!D, "Internal Error! killThread() can only ever be called from main application thread!"), G(e2, "Internal Error! Null pthread_ptr in killThread!");
        var t3 = en.pthreads[e2];
        delete en.pthreads[e2], _t(t3), Xi(e2), en.runningWorkers.splice(en.runningWorkers.indexOf(t3), 1), t3.pthread_ptr = 0;
      }
      function gt(e2) {
        G(!D, "Internal Error! cancelThread() can only ever be called from main application thread!"), G(e2, "Internal Error! Null pthread_ptr in cancelThread!");
        var t3 = en.pthreads[e2];
        t3.postMessage({ cmd: "cancel", type: "cmd" });
      }
      function ht(e2) {
        G(!D, "Internal Error! cleanupThread() can only ever be called from main application thread!"), G(e2, "Internal Error! Null pthread_ptr in cleanupThread!");
        var t3 = en.pthreads[e2];
        G(t3), en.returnWorkerToPool(t3);
      }
      var yt = function(t3, n2) {
        return d2().fill(0, t3, t3 + n2), t3;
      };
      function Ct(e2) {
        G(!D, "Internal Error! spawnThread() can only ever be called from main application thread!"), G(e2.pthread_ptr, "Internal error, no pthread ptr!");
        var t3 = en.getNewWorker();
        if (!t3) return 6;
        G(!t3.pthread_ptr, "Internal error!"), en.runningWorkers.push(t3), en.pthreads[e2.pthread_ptr] = t3, t3.pthread_ptr = e2.pthread_ptr;
        var n2 = { cmd: "run", start_routine: e2.startRoutine, arg: e2.arg, pthread_ptr: e2.pthread_ptr };
        return t3.postMessage(babelHelpers.extends({}, n2, { type: "cmd" }), e2.transferList), 0;
      }
      var bt = { isAbs: function(t3) {
        return t3.charAt(0) === "/";
      }, splitPath: function(t3) {
        var e2 = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
        return e2.exec(t3).slice(1);
      }, normalizeArray: function(t3, n2) {
        for (var e2 = 0, r2 = t3.length - 1; r2 >= 0; r2--) {
          var o2 = t3[r2];
          o2 === "." ? t3.splice(r2, 1) : o2 === ".." ? (t3.splice(r2, 1), e2++) : e2 && (t3.splice(r2, 1), e2--);
        }
        if (n2) for (; e2; e2--) t3.unshift("..");
        return t3;
      }, normalize: function(t3) {
        var e2 = bt.isAbs(t3), n2 = t3.substr(-1) === "/";
        return t3 = bt.normalizeArray(t3.split("/").filter(function(e3) {
          return !!e3;
        }), !e2).join("/"), !t3 && !e2 && (t3 = "."), t3 && n2 && (t3 += "/"), (e2 ? "/" : "") + t3;
      }, dirname: function(t3) {
        var e2 = bt.splitPath(t3), n2 = e2[0], r2 = e2[1];
        return !n2 && !r2 ? "." : (r2 && (r2 = r2.substr(0, r2.length - 1)), n2 + r2);
      }, basename: function(t3) {
        if (t3 === "/") return "/";
        t3 = bt.normalize(t3), t3 = t3.replace(/\/$/, "");
        var e2 = t3.lastIndexOf("/");
        return e2 === -1 ? t3 : t3.substr(e2 + 1);
      }, join: function() {
        var e2 = Array.prototype.slice.call(arguments);
        return bt.normalize(e2.join("/"));
      }, join2: function(t3, n2) {
        return bt.normalize(t3 + "/" + n2);
      } }, vt = function() {
        if (typeof crypto == "object" && typeof crypto.getRandomValues == "function") return function(e2) {
          return e2.set(crypto.getRandomValues(new Uint8Array(e2.byteLength))), e2;
        };
        ke("no cryptographic support found for randomDevice. consider polyfilling it if you want to use something insecure like Math.random(), e.g. put this in a --pre-js: var crypto = { getRandomValues: (array) => { for (var i = 0; i < array.length; i++) array[i] = (Math.random()*256)|0 } };");
      }, St = function(t3) {
        return (St = vt())(t3);
      }, Rt = { resolve: function() {
        for (var e2 = "", t3 = false, n2 = arguments.length - 1; n2 >= -1 && !t3; n2--) {
          var r2 = n2 >= 0 ? arguments[n2] : zt.cwd();
          if (typeof r2 != "string") throw new TypeError("Arguments to path.resolve must be strings");
          if (!r2) return "";
          e2 = r2 + "/" + e2, t3 = bt.isAbs(r2);
        }
        return e2 = bt.normalizeArray(e2.split("/").filter(function(e3) {
          return !!e3;
        }), !t3).join("/"), (t3 ? "/" : "") + e2 || ".";
      }, relative: function(t3, n2) {
        t3 = Rt.resolve(t3).substr(1), n2 = Rt.resolve(n2).substr(1);
        function e2(e3) {
          for (var t4 = 0; t4 < e3.length && e3[t4] === ""; t4++) ;
          for (var n3 = e3.length - 1; n3 >= 0 && e3[n3] === ""; n3--) ;
          return t4 > n3 ? [] : e3.slice(t4, n3 - t4 + 1);
        }
        for (var r2 = e2(t3.split("/")), o2 = e2(n2.split("/")), a3 = Math.min(r2.length, o2.length), i3 = a3, l3 = 0; l3 < a3; l3++) if (r2[l3] !== o2[l3]) {
          i3 = l3;
          break;
        }
        for (var s2 = [], l3 = i3; l3 < r2.length; l3++) s2.push("..");
        return s2 = s2.concat(o2.slice(i3)), s2.join("/");
      } }, Lt = typeof TextDecoder != "undefined" ? new TextDecoder("utf8") : void 0, Et = function(t3, n2, r2) {
        for (var e2 = n2 + r2, o2 = n2; t3[o2] && !(o2 >= e2); ) ++o2;
        if (o2 - n2 > 16 && t3.buffer && Lt) return Lt.decode(t3.slice(n2, o2));
        for (var a3 = ""; n2 < o2; ) {
          var i3 = t3[n2++];
          if (!(i3 & 128)) {
            a3 += String.fromCharCode(i3);
            continue;
          }
          var l3 = t3[n2++] & 63;
          if ((i3 & 224) == 192) {
            a3 += String.fromCharCode((i3 & 31) << 6 | l3);
            continue;
          }
          var s2 = t3[n2++] & 63;
          if ((i3 & 240) == 224 ? i3 = (i3 & 15) << 12 | l3 << 6 | s2 : ((i3 & 248) != 240 && dn("Invalid UTF-8 leading byte " + Jt(i3) + " encountered when deserializing a UTF-8 string in wasm memory to a JS string!"), i3 = (i3 & 7) << 18 | l3 << 12 | s2 << 6 | t3[n2++] & 63), i3 < 65536) a3 += String.fromCharCode(i3);
          else {
            var u2 = i3 - 65536;
            a3 += String.fromCharCode(55296 | u2 >> 10, 56320 | u2 & 1023);
          }
        }
        return a3;
      }, kt = [], It = function(t3) {
        for (var e2 = 0, n2 = 0; n2 < t3.length; ++n2) {
          var r2 = t3.charCodeAt(n2);
          r2 <= 127 ? e2++ : r2 <= 2047 ? e2 += 2 : r2 >= 55296 && r2 <= 57343 ? (e2 += 4, ++n2) : e2 += 3;
        }
        return e2;
      }, Tt = function(t3, n2, r2, o2) {
        if (G(typeof t3 == "string"), !(o2 > 0)) return 0;
        for (var e2 = r2, a3 = r2 + o2 - 1, i3 = 0; i3 < t3.length; ++i3) {
          var l3 = t3.charCodeAt(i3);
          if (l3 >= 55296 && l3 <= 57343) {
            var s2 = t3.charCodeAt(++i3);
            l3 = 65536 + ((l3 & 1023) << 10) | s2 & 1023;
          }
          if (l3 <= 127) {
            if (r2 >= a3) break;
            n2[r2++] = l3;
          } else if (l3 <= 2047) {
            if (r2 + 1 >= a3) break;
            n2[r2++] = 192 | l3 >> 6, n2[r2++] = 128 | l3 & 63;
          } else if (l3 <= 65535) {
            if (r2 + 2 >= a3) break;
            n2[r2++] = 224 | l3 >> 12, n2[r2++] = 128 | l3 >> 6 & 63, n2[r2++] = 128 | l3 & 63;
          } else {
            if (r2 + 3 >= a3) break;
            l3 > 1114111 && dn("Invalid Unicode code point " + Jt(l3) + " encountered when serializing a JS string to a UTF-8 string in wasm memory! (Valid unicode code points should be in range 0-0x10FFFF)."), n2[r2++] = 240 | l3 >> 18, n2[r2++] = 128 | l3 >> 12 & 63, n2[r2++] = 128 | l3 >> 6 & 63, n2[r2++] = 128 | l3 & 63;
          }
        }
        return n2[r2] = 0, r2 - e2;
      };
      function Dt(e2, t3, n2) {
        var r2 = n2 > 0 ? n2 : It(e2) + 1, o2 = new Array(r2), a3 = Tt(e2, o2, 0, o2.length);
        return t3 && (o2.length = a3), o2;
      }
      var xt = function() {
        if (!kt.length) {
          var e2 = null;
          if (typeof window != "undefined" && typeof window.prompt == "function" ? (e2 = window.prompt("Input: "), e2 !== null && (e2 += "\n")) : typeof readline == "function" && (e2 = readline(), e2 !== null && (e2 += "\n")), !e2) return null;
          kt = Dt(e2, true);
        }
        return kt.shift();
      }, $t = { ttys: [], init: function() {
      }, shutdown: function() {
      }, register: function(t3, n2) {
        $t.ttys[t3] = { input: [], output: [], ops: n2 }, zt.registerDevice(t3, $t.stream_ops);
      }, stream_ops: { open: function(t3) {
        var e2 = $t.ttys[t3.node.rdev];
        if (!e2) throw new zt.ErrnoError(43);
        t3.tty = e2, t3.seekable = false;
      }, close: function(t3) {
        t3.tty.ops.fsync(t3.tty);
      }, fsync: function(t3) {
        t3.tty.ops.fsync(t3.tty);
      }, read: function(t3, n2, r2, o2, a3) {
        if (!t3.tty || !t3.tty.ops.get_char) throw new zt.ErrnoError(60);
        for (var e2 = 0, i3 = 0; i3 < o2; i3++) {
          var l3;
          try {
            l3 = t3.tty.ops.get_char(t3.tty);
          } catch (e3) {
            throw new zt.ErrnoError(29);
          }
          if (l3 === void 0 && e2 === 0) throw new zt.ErrnoError(6);
          if (l3 == null) break;
          e2++, n2[r2 + i3] = l3;
        }
        return e2 && (t3.node.timestamp = Date.now()), e2;
      }, write: function(t3, n2, r2, o2, a3) {
        if (!t3.tty || !t3.tty.ops.put_char) throw new zt.ErrnoError(60);
        try {
          for (var e2 = 0; e2 < o2; e2++) t3.tty.ops.put_char(t3.tty, n2[r2 + e2]);
        } catch (e3) {
          throw new zt.ErrnoError(29);
        }
        return o2 && (t3.node.timestamp = Date.now()), e2;
      } }, default_tty_ops: { get_char: function(t3) {
        return xt();
      }, put_char: function(t3, n2) {
        n2 === null || n2 === 10 ? (A(Et(t3.output, 0)), t3.output = []) : n2 != 0 && t3.output.push(n2);
      }, fsync: function(t3) {
        t3.output && t3.output.length > 0 && (A(Et(t3.output, 0)), t3.output = []);
      }, ioctl_tcgets: function(t3) {
        return { c_iflag: 25856, c_oflag: 5, c_cflag: 191, c_lflag: 35387, c_cc: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
      }, ioctl_tcsets: function(t3, n2, r2) {
        return 0;
      }, ioctl_tiocgwinsz: function(t3) {
        return [24, 80];
      } }, default_tty1_ops: { put_char: function(t3, n2) {
        n2 === null || n2 === 10 ? (F(Et(t3.output, 0)), t3.output = []) : n2 != 0 && t3.output.push(n2);
      }, fsync: function(t3) {
        t3.output && t3.output.length > 0 && (F(Et(t3.output, 0)), t3.output = []);
      } } }, Pt = function(t3, n2) {
        return G(n2, "alignment argument is required"), Math.ceil(t3 / n2) * n2;
      }, Nt = function(t3) {
        t3 = Pt(t3, 65536);
        var e2 = Bi(65536, t3);
        return e2 ? yt(e2, t3) : 0;
      }, Mt = { ops_table: null, mount: function(t3) {
        return Mt.createNode(null, "/", 16895, 0);
      }, createNode: function(t3, n2, r2, o2) {
        if (zt.isBlkdev(r2) || zt.isFIFO(r2)) throw new zt.ErrnoError(63);
        Mt.ops_table || (Mt.ops_table = { dir: { node: { getattr: Mt.node_ops.getattr, setattr: Mt.node_ops.setattr, lookup: Mt.node_ops.lookup, mknod: Mt.node_ops.mknod, rename: Mt.node_ops.rename, unlink: Mt.node_ops.unlink, rmdir: Mt.node_ops.rmdir, readdir: Mt.node_ops.readdir, symlink: Mt.node_ops.symlink }, stream: { llseek: Mt.stream_ops.llseek } }, file: { node: { getattr: Mt.node_ops.getattr, setattr: Mt.node_ops.setattr }, stream: { llseek: Mt.stream_ops.llseek, read: Mt.stream_ops.read, write: Mt.stream_ops.write, allocate: Mt.stream_ops.allocate, mmap: Mt.stream_ops.mmap, msync: Mt.stream_ops.msync } }, link: { node: { getattr: Mt.node_ops.getattr, setattr: Mt.node_ops.setattr, readlink: Mt.node_ops.readlink }, stream: {} }, chrdev: { node: { getattr: Mt.node_ops.getattr, setattr: Mt.node_ops.setattr }, stream: zt.chrdev_stream_ops } });
        var e2 = zt.createNode(t3, n2, r2, o2);
        return zt.isDir(e2.mode) ? (e2.node_ops = Mt.ops_table.dir.node, e2.stream_ops = Mt.ops_table.dir.stream, e2.contents = {}) : zt.isFile(e2.mode) ? (e2.node_ops = Mt.ops_table.file.node, e2.stream_ops = Mt.ops_table.file.stream, e2.usedBytes = 0, e2.contents = null) : zt.isLink(e2.mode) ? (e2.node_ops = Mt.ops_table.link.node, e2.stream_ops = Mt.ops_table.link.stream) : zt.isChrdev(e2.mode) && (e2.node_ops = Mt.ops_table.chrdev.node, e2.stream_ops = Mt.ops_table.chrdev.stream), e2.timestamp = Date.now(), t3 && (t3.contents[n2] = e2, t3.timestamp = e2.timestamp), e2;
      }, getFileDataAsTypedArray: function(t3) {
        return t3.contents ? t3.contents.subarray ? t3.contents.subarray(0, t3.usedBytes) : new Uint8Array(t3.contents) : new Uint8Array(0);
      }, expandFileStorage: function(t3, n2) {
        var e2 = t3.contents ? t3.contents.length : 0;
        if (!(e2 >= n2)) {
          var r2 = 1024 * 1024;
          n2 = Math.max(n2, e2 * (e2 < r2 ? 2 : 1.125) >>> 0), e2 != 0 && (n2 = Math.max(n2, 256));
          var o2 = t3.contents;
          t3.contents = new Uint8Array(n2), t3.usedBytes > 0 && t3.contents.set(o2.subarray(0, t3.usedBytes), 0);
        }
      }, resizeFileStorage: function(t3, n2) {
        if (t3.usedBytes != n2) if (n2 == 0) t3.contents = null, t3.usedBytes = 0;
        else {
          var e2 = t3.contents;
          t3.contents = new Uint8Array(n2), e2 && t3.contents.set(e2.subarray(0, Math.min(n2, t3.usedBytes))), t3.usedBytes = n2;
        }
      }, node_ops: { getattr: function(t3) {
        var e2 = {};
        return e2.dev = zt.isChrdev(t3.mode) ? t3.id : 1, e2.ino = t3.id, e2.mode = t3.mode, e2.nlink = 1, e2.uid = 0, e2.gid = 0, e2.rdev = t3.rdev, zt.isDir(t3.mode) ? e2.size = 4096 : zt.isFile(t3.mode) ? e2.size = t3.usedBytes : zt.isLink(t3.mode) ? e2.size = t3.link.length : e2.size = 0, e2.atime = new Date(t3.timestamp), e2.mtime = new Date(t3.timestamp), e2.ctime = new Date(t3.timestamp), e2.blksize = 4096, e2.blocks = Math.ceil(e2.size / e2.blksize), e2;
      }, setattr: function(t3, n2) {
        n2.mode !== void 0 && (t3.mode = n2.mode), n2.timestamp !== void 0 && (t3.timestamp = n2.timestamp), n2.size !== void 0 && Mt.resizeFileStorage(t3, n2.size);
      }, lookup: function(t3, n2) {
        throw zt.genericErrors[44];
      }, mknod: function(t3, n2, r2, o2) {
        return Mt.createNode(t3, n2, r2, o2);
      }, rename: function(t3, n2, r2) {
        if (zt.isDir(t3.mode)) {
          var e2;
          try {
            e2 = zt.lookupNode(n2, r2);
          } catch (e3) {
          }
          if (e2) for (var o2 in e2.contents) throw new zt.ErrnoError(55);
        }
        delete t3.parent.contents[t3.name], t3.parent.timestamp = Date.now(), t3.name = r2, n2.contents[r2] = t3, n2.timestamp = t3.parent.timestamp, t3.parent = n2;
      }, unlink: function(t3, n2) {
        delete t3.contents[n2], t3.timestamp = Date.now();
      }, rmdir: function(t3, n2) {
        var e2 = zt.lookupNode(t3, n2);
        for (var r2 in e2.contents) throw new zt.ErrnoError(55);
        delete t3.contents[n2], t3.timestamp = Date.now();
      }, readdir: function(t3) {
        var e2 = [".", ".."];
        for (var n2 in t3.contents) Object.prototype.hasOwnProperty.call(t3.contents, n2) && e2.push(n2);
        return e2;
      }, symlink: function(t3, n2, r2) {
        var e2 = Mt.createNode(t3, n2, 41471, 0);
        return e2.link = r2, e2;
      }, readlink: function(t3) {
        if (!zt.isLink(t3.mode)) throw new zt.ErrnoError(28);
        return t3.link;
      } }, stream_ops: { read: function(t3, n2, r2, o2, a3) {
        var e2 = t3.node.contents;
        if (a3 >= t3.node.usedBytes) return 0;
        var i3 = Math.min(t3.node.usedBytes - a3, o2);
        if (G(i3 >= 0), i3 > 8 && e2.subarray) n2.set(e2.subarray(a3, a3 + i3), r2);
        else for (var l3 = 0; l3 < i3; l3++) n2[r2 + l3] = e2[a3 + l3];
        return i3;
      }, write: function(t3, n2, r2, o2, a3, i3) {
        if (G(!(n2 instanceof ArrayBuffer)), n2.buffer === l2().buffer && (i3 = false), !o2) return 0;
        var e2 = t3.node;
        if (e2.timestamp = Date.now(), n2.subarray && (!e2.contents || e2.contents.subarray)) {
          if (i3) return G(a3 === 0, "canOwn must imply no weird position inside the file"), e2.contents = n2.subarray(r2, r2 + o2), e2.usedBytes = o2, o2;
          if (e2.usedBytes === 0 && a3 === 0) return e2.contents = n2.slice(r2, r2 + o2), e2.usedBytes = o2, o2;
          if (a3 + o2 <= e2.usedBytes) return e2.contents.set(n2.subarray(r2, r2 + o2), a3), o2;
        }
        if (Mt.expandFileStorage(e2, a3 + o2), e2.contents.subarray && n2.subarray) e2.contents.set(n2.subarray(r2, r2 + o2), a3);
        else for (var s2 = 0; s2 < o2; s2++) e2.contents[a3 + s2] = n2[r2 + s2];
        return e2.usedBytes = Math.max(e2.usedBytes, a3 + o2), o2;
      }, llseek: function(t3, n2, r2) {
        var e2 = n2;
        if (r2 === 1 ? e2 += t3.position : r2 === 2 && zt.isFile(t3.node.mode) && (e2 += t3.node.usedBytes), e2 < 0) throw new zt.ErrnoError(28);
        return e2;
      }, allocate: function(t3, n2, r2) {
        Mt.expandFileStorage(t3.node, n2 + r2), t3.node.usedBytes = Math.max(t3.node.usedBytes, n2 + r2);
      }, mmap: function(t3, n2, r2, o2, a3) {
        if (!zt.isFile(t3.node.mode)) throw new zt.ErrnoError(43);
        var e2, i3, s2 = t3.node.contents;
        if (!(a3 & 2) && s2.buffer === l2().buffer) i3 = false, e2 = s2.byteOffset;
        else {
          if ((r2 > 0 || r2 + n2 < s2.length) && (s2.subarray ? s2 = s2.subarray(r2, r2 + n2) : s2 = Array.prototype.slice.call(s2, r2, r2 + n2)), i3 = true, e2 = Nt(n2), !e2) throw new zt.ErrnoError(48);
          l2().set(s2, e2);
        }
        return { ptr: e2, allocated: i3 };
      }, msync: function(t3, n2, r2, o2, a3) {
        return Mt.stream_ops.write(t3, n2, 0, o2, r2, false), 0;
      } } }, wt = function(t3, n2, r2, o2) {
        var e2 = o2 ? "" : Re("al " + t3);
        N(t3, function(r3) {
          G(r3, 'Loading data file "' + t3 + '" failed (no arrayBuffer).'), n2(new Uint8Array(r3)), e2 && Ee(e2);
        }, function(e3) {
          if (r2) r2();
          else throw 'Loading data file "' + t3 + '" failed.';
        }), e2 && Le(e2);
      }, At = y.preloadPlugins || [];
      function Ft(e2, t3, n2, r2) {
        typeof ga != "undefined" && ga.init();
        var o2 = false;
        return At.forEach(function(a3) {
          o2 || a3.canHandle(t3) && (a3.handle(e2, t3, n2, r2), o2 = true);
        }), o2;
      }
      function Ot(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2) {
        var c2 = t3 ? Rt.resolve(bt.join2(e2, t3)) : e2, d3 = Re("cp " + c2);
        function m2(n3) {
          function m3(n4) {
            u2 && u2(), l3 || zt.createDataFile(e2, t3, n4, r2, o2, s2), a3 && a3(), Ee(d3);
          }
          Ft(n3, c2, m3, function() {
            i3 && i3(), Ee(d3);
          }) || m3(n3);
        }
        Le(d3), typeof n2 == "string" ? wt(n2, function(e3) {
          return m2(e3);
        }, i3) : m2(n2);
      }
      function Bt(e2) {
        var t3 = { r: 0, "r+": 2, w: 577, "w+": 578, a: 1089, "a+": 1090 }, n2 = t3[e2];
        if (typeof n2 == "undefined") throw new Error("Unknown file open mode: " + e2);
        return n2;
      }
      function Wt(e2, t3) {
        var n2 = 0;
        return e2 && (n2 |= 365), t3 && (n2 |= 146), n2;
      }
      var qt = { dbs: {}, indexedDB: (function(e2) {
        function t3() {
          return e2.apply(this, arguments);
        }
        return t3.toString = function() {
          return e2.toString();
        }, t3;
      })(function() {
        if (typeof indexedDB != "undefined") return indexedDB;
        var e2 = null;
        return typeof window == "object" && (e2 = window.indexedDB || window.mozIndexedDB || window.webkitIndexedDB || window.msIndexedDB), G(e2, "IDBFS used, but indexedDB not supported"), e2;
      }), DB_VERSION: 21, DB_STORE_NAME: "FILE_DATA", mount: function(t3) {
        return Mt.mount.apply(null, arguments);
      }, syncfs: function(t3, n2, r2) {
        qt.getLocalSet(t3, function(e2, o2) {
          if (e2) return r2(e2);
          qt.getRemoteSet(t3, function(e3, t4) {
            if (e3) return r2(e3);
            var a3 = n2 ? t4 : o2, i3 = n2 ? o2 : t4;
            qt.reconcile(a3, i3, r2);
          });
        });
      }, quit: function() {
        Object.values(qt.dbs).forEach(function(e2) {
          return e2.close();
        }), qt.dbs = {};
      }, getDB: function(t3, n2) {
        var e2 = qt.dbs[t3];
        if (e2) return n2(null, e2);
        var r2;
        try {
          r2 = qt.indexedDB().open(t3, qt.DB_VERSION);
        } catch (e3) {
          return n2(e3);
        }
        if (!r2) return n2("Unable to connect to IndexedDB");
        r2.onupgradeneeded = function(e3) {
          var t4 = e3.target.result, n3 = e3.target.transaction, r3;
          t4.objectStoreNames.contains(qt.DB_STORE_NAME) ? r3 = n3.objectStore(qt.DB_STORE_NAME) : r3 = t4.createObjectStore(qt.DB_STORE_NAME), r3.indexNames.contains("timestamp") || r3.createIndex("timestamp", "timestamp", { unique: false });
        }, r2.onsuccess = function() {
          e2 = r2.result, qt.dbs[t3] = e2, n2(null, e2);
        }, r2.onerror = function(e3) {
          n2(e3.target.error), e3.preventDefault();
        };
      }, getLocalSet: function(t3, n2) {
        var e2 = {};
        function r2(e3) {
          return e3 !== "." && e3 !== "..";
        }
        function o2(e3) {
          return function(t4) {
            return bt.join2(e3, t4);
          };
        }
        for (var a3 = zt.readdir(t3.mountpoint).filter(r2).map(o2(t3.mountpoint)); a3.length; ) {
          var i3 = a3.pop(), l3;
          try {
            l3 = zt.stat(i3);
          } catch (e3) {
            return n2(e3);
          }
          zt.isDir(l3.mode) && a3.push.apply(a3, zt.readdir(i3).filter(r2).map(o2(i3))), e2[i3] = { timestamp: l3.mtime };
        }
        return n2(null, { type: "local", entries: e2 });
      }, getRemoteSet: function(t3, n2) {
        var e2 = {};
        qt.getDB(t3.mountpoint, function(t4, r2) {
          if (t4) return n2(t4);
          try {
            var o2 = r2.transaction([qt.DB_STORE_NAME], "readonly");
            o2.onerror = function(e3) {
              n2(e3.target.error), e3.preventDefault();
            };
            var a3 = o2.objectStore(qt.DB_STORE_NAME), i3 = a3.index("timestamp");
            i3.openKeyCursor().onsuccess = function(t5) {
              var o3 = t5.target.result;
              if (!o3) return n2(null, { type: "remote", db: r2, entries: e2 });
              e2[o3.primaryKey] = { timestamp: o3.key }, o3.continue();
            };
          } catch (e3) {
            return n2(e3);
          }
        });
      }, loadLocalEntry: function(t3, n2) {
        var e2, r2;
        try {
          var o2 = zt.lookupPath(t3);
          r2 = o2.node, e2 = zt.stat(t3);
        } catch (e3) {
          return n2(e3);
        }
        return zt.isDir(e2.mode) ? n2(null, { timestamp: e2.mtime, mode: e2.mode }) : zt.isFile(e2.mode) ? (r2.contents = Mt.getFileDataAsTypedArray(r2), n2(null, { timestamp: e2.mtime, mode: e2.mode, contents: r2.contents })) : n2(new Error("node type not supported"));
      }, storeLocalEntry: function(t3, n2, r2) {
        try {
          if (zt.isDir(n2.mode)) zt.mkdirTree(t3, n2.mode);
          else if (zt.isFile(n2.mode)) zt.writeFile(t3, n2.contents, { canOwn: true });
          else return r2(new Error("node type not supported"));
          zt.chmod(t3, n2.mode), zt.utime(t3, n2.timestamp, n2.timestamp);
        } catch (e2) {
          return r2(e2);
        }
        r2(null);
      }, removeLocalEntry: function(t3, n2) {
        try {
          var e2 = zt.stat(t3);
          zt.isDir(e2.mode) ? zt.rmdir(t3) : zt.isFile(e2.mode) && zt.unlink(t3);
        } catch (e3) {
          return n2(e3);
        }
        n2(null);
      }, loadRemoteEntry: function(t3, n2, r2) {
        var e2 = t3.get(n2);
        e2.onsuccess = function(e3) {
          r2(null, e3.target.result);
        }, e2.onerror = function(e3) {
          r2(e3.target.error), e3.preventDefault();
        };
      }, storeRemoteEntry: function(t3, n2, r2, o2) {
        try {
          var e2 = t3.put(r2, n2);
        } catch (e3) {
          o2(e3);
          return;
        }
        e2.onsuccess = function() {
          o2(null);
        }, e2.onerror = function(e3) {
          o2(e3.target.error), e3.preventDefault();
        };
      }, removeRemoteEntry: function(t3, n2, r2) {
        var e2 = t3.delete(n2);
        e2.onsuccess = function() {
          r2(null);
        }, e2.onerror = function(e3) {
          r2(e3.target.error), e3.preventDefault();
        };
      }, reconcile: function(t3, n2, r2) {
        var e2 = 0, o2 = [];
        Object.keys(t3.entries).forEach(function(r3) {
          var a4 = t3.entries[r3], i3 = n2.entries[r3];
          (!i3 || a4.timestamp.getTime() != i3.timestamp.getTime()) && (o2.push(r3), e2++);
        });
        var a3 = [];
        if (Object.keys(n2.entries).forEach(function(n3) {
          t3.entries[n3] || (a3.push(n3), e2++);
        }), !e2) return r2(null);
        var l3 = false, s2 = t3.type === "remote" ? t3.db : n2.db, u2 = s2.transaction([qt.DB_STORE_NAME], "readwrite"), c2 = u2.objectStore(qt.DB_STORE_NAME);
        function d3(e3) {
          if (e3 && !l3) return l3 = true, r2(e3);
        }
        u2.onerror = function(e3) {
          d3(i2.error), e3.preventDefault();
        }, u2.oncomplete = function(e3) {
          l3 || r2(null);
        }, o2.sort().forEach(function(e3) {
          n2.type === "local" ? qt.loadRemoteEntry(c2, e3, function(t4, n3) {
            if (t4) return d3(t4);
            qt.storeLocalEntry(e3, n3, d3);
          }) : qt.loadLocalEntry(e3, function(t4, n3) {
            if (t4) return d3(t4);
            qt.storeRemoteEntry(c2, e3, n3, d3);
          });
        }), a3.sort().reverse().forEach(function(e3) {
          n2.type === "local" ? qt.removeLocalEntry(e3, d3) : qt.removeRemoteEntry(c2, e3, d3);
        });
      } }, Ut = { 0: "Success", 1: "Arg list too long", 2: "Permission denied", 3: "Address already in use", 4: "Address not available", 5: "Address family not supported by protocol family", 6: "No more processes", 7: "Socket already connected", 8: "Bad file number", 9: "Trying to read unreadable message", 10: "Mount device busy", 11: "Operation canceled", 12: "No children", 13: "Connection aborted", 14: "Connection refused", 15: "Connection reset by peer", 16: "File locking deadlock error", 17: "Destination address required", 18: "Math arg out of domain of func", 19: "Quota exceeded", 20: "File exists", 21: "Bad address", 22: "File too large", 23: "Host is unreachable", 24: "Identifier removed", 25: "Illegal byte sequence", 26: "Connection already in progress", 27: "Interrupted system call", 28: "Invalid argument", 29: "I/O error", 30: "Socket is already connected", 31: "Is a directory", 32: "Too many symbolic links", 33: "Too many open files", 34: "Too many links", 35: "Message too long", 36: "Multihop attempted", 37: "File or path name too long", 38: "Network interface is not configured", 39: "Connection reset by network", 40: "Network is unreachable", 41: "Too many open files in system", 42: "No buffer space available", 43: "No such device", 44: "No such file or directory", 45: "Exec format error", 46: "No record locks available", 47: "The link has been severed", 48: "Not enough core", 49: "No message of desired type", 50: "Protocol not available", 51: "No space left on device", 52: "Function not implemented", 53: "Socket is not connected", 54: "Not a directory", 55: "Directory not empty", 56: "State not recoverable", 57: "Socket operation on non-socket", 59: "Not a typewriter", 60: "No such device or address", 61: "Value too large for defined data type", 62: "Previous owner died", 63: "Not super-user", 64: "Broken pipe", 65: "Protocol error", 66: "Unknown protocol", 67: "Protocol wrong type for socket", 68: "Math result not representable", 69: "Read only file system", 70: "Illegal seek", 71: "No such process", 72: "Stale file handle", 73: "Connection timed out", 74: "Text file busy", 75: "Cross-device link", 100: "Device not a stream", 101: "Bad font file fmt", 102: "Invalid slot", 103: "Invalid request code", 104: "No anode", 105: "Block device required", 106: "Channel number out of range", 107: "Level 3 halted", 108: "Level 3 reset", 109: "Link number out of range", 110: "Protocol driver not attached", 111: "No CSI structure available", 112: "Level 2 halted", 113: "Invalid exchange", 114: "Invalid request descriptor", 115: "Exchange full", 116: "No data (for no delay io)", 117: "Timer expired", 118: "Out of streams resources", 119: "Machine is not on the network", 120: "Package not installed", 121: "The object is remote", 122: "Advertise error", 123: "Srmount error", 124: "Communication error on send", 125: "Cross mount point (not really error)", 126: "Given log. name not unique", 127: "f.d. invalid for this operation", 128: "Remote address changed", 129: "Can   access a needed shared lib", 130: "Accessing a corrupted shared lib", 131: ".lib section in a.out corrupted", 132: "Attempting to link in too many libs", 133: "Attempting to exec a shared library", 135: "Streams pipe error", 136: "Too many users", 137: "Socket type not supported", 138: "Not supported", 139: "Protocol family not supported", 140: "Can't send after socket shutdown", 141: "Too many references", 142: "Host is down", 148: "No medium (in tape drive)", 156: "Level 2 not synchronized" }, Vt = {};
      function Ht(e2) {
        return dn("warning: build with -sDEMANGLE_SUPPORT to link in libcxxabi demangling"), e2;
      }
      function Gt(e2) {
        var t3 = /\b_Z[\w\d_]+/g;
        return e2.replace(t3, function(e3) {
          var t4 = Ht(e3);
          return e3 === t4 ? e3 : t4 + " [" + e3 + "]";
        });
      }
      var zt = { root: null, mounts: [], devices: {}, streams: [], nextInode: 1, nameTable: null, currentPath: "/", initialized: false, ignorePermissions: true, ErrnoError: null, genericErrors: {}, filesystems: null, syncFSRequests: 0, lookupPath: function(t3, n2) {
        if (n2 === void 0 && (n2 = {}), t3 = Rt.resolve(t3), !t3) return { path: "", node: null };
        var e2 = { follow_mount: true, recurse_count: 0 };
        if (n2 = Object.assign(e2, n2), n2.recurse_count > 8) throw new zt.ErrnoError(32);
        for (var r2 = t3.split("/").filter(function(e3) {
          return !!e3;
        }), o2 = zt.root, a3 = "/", i3 = 0; i3 < r2.length; i3++) {
          var l3 = i3 === r2.length - 1;
          if (l3 && n2.parent) break;
          if (o2 = zt.lookupNode(o2, r2[i3]), a3 = bt.join2(a3, r2[i3]), zt.isMountpoint(o2) && (!l3 || l3 && n2.follow_mount) && (o2 = o2.mounted.root), !l3 || n2.follow) for (var s2 = 0; zt.isLink(o2.mode); ) {
            var u2 = zt.readlink(a3);
            a3 = Rt.resolve(bt.dirname(a3), u2);
            var c2 = zt.lookupPath(a3, { recurse_count: n2.recurse_count + 1 });
            if (o2 = c2.node, s2++ > 40) throw new zt.ErrnoError(32);
          }
        }
        return { path: a3, node: o2 };
      }, getPath: function(t3) {
        for (var e2; ; ) {
          if (zt.isRoot(t3)) {
            var n2 = t3.mount.mountpoint;
            return e2 ? n2[n2.length - 1] !== "/" ? n2 + "/" + e2 : n2 + e2 : n2;
          }
          e2 = e2 ? t3.name + "/" + e2 : t3.name, t3 = t3.parent;
        }
      }, hashName: function(t3, n2) {
        for (var e2 = 0, r2 = 0; r2 < n2.length; r2++) e2 = (e2 << 5) - e2 + n2.charCodeAt(r2) | 0;
        return (t3 + e2 >>> 0) % zt.nameTable.length;
      }, hashAddNode: function(t3) {
        var e2 = zt.hashName(t3.parent.id, t3.name);
        t3.name_next = zt.nameTable[e2], zt.nameTable[e2] = t3;
      }, hashRemoveNode: function(t3) {
        var e2 = zt.hashName(t3.parent.id, t3.name);
        if (zt.nameTable[e2] === t3) zt.nameTable[e2] = t3.name_next;
        else for (var n2 = zt.nameTable[e2]; n2; ) {
          if (n2.name_next === t3) {
            n2.name_next = t3.name_next;
            break;
          }
          n2 = n2.name_next;
        }
      }, lookupNode: function(t3, n2) {
        var e2 = zt.mayLookup(t3);
        if (e2) throw new zt.ErrnoError(e2, t3);
        for (var r2 = zt.hashName(t3.id, n2), o2 = zt.nameTable[r2]; o2; o2 = o2.name_next) {
          var a3 = o2.name;
          if (o2.parent.id === t3.id && a3 === n2) return o2;
        }
        return zt.lookup(t3, n2);
      }, createNode: function(t3, n2, r2, o2) {
        G(typeof t3 == "object");
        var e2 = new zt.FSNode(t3, n2, r2, o2);
        return zt.hashAddNode(e2), e2;
      }, destroyNode: function(t3) {
        zt.hashRemoveNode(t3);
      }, isRoot: function(t3) {
        return t3 === t3.parent;
      }, isMountpoint: function(t3) {
        return !!t3.mounted;
      }, isFile: function(t3) {
        return (t3 & 61440) === 32768;
      }, isDir: function(t3) {
        return (t3 & 61440) === 16384;
      }, isLink: function(t3) {
        return (t3 & 61440) === 40960;
      }, isChrdev: function(t3) {
        return (t3 & 61440) === 8192;
      }, isBlkdev: function(t3) {
        return (t3 & 61440) === 24576;
      }, isFIFO: function(t3) {
        return (t3 & 61440) === 4096;
      }, isSocket: function(t3) {
        return (t3 & 49152) === 49152;
      }, flagsToPermissionString: function(t3) {
        var e2 = ["r", "w", "rw"][t3 & 3];
        return t3 & 512 && (e2 += "w"), e2;
      }, nodePermissions: function(t3, n2) {
        return zt.ignorePermissions ? 0 : n2.includes("r") && !(t3.mode & 292) || n2.includes("w") && !(t3.mode & 146) || n2.includes("x") && !(t3.mode & 73) ? 2 : 0;
      }, mayLookup: function(t3) {
        var e2 = zt.nodePermissions(t3, "x");
        return e2 || (t3.node_ops.lookup ? 0 : 2);
      }, mayCreate: function(t3, n2) {
        try {
          var e2 = zt.lookupNode(t3, n2);
          return 20;
        } catch (e3) {
        }
        return zt.nodePermissions(t3, "wx");
      }, mayDelete: function(t3, n2, r2) {
        var e2;
        try {
          e2 = zt.lookupNode(t3, n2);
        } catch (e3) {
          return e3.errno;
        }
        var o2 = zt.nodePermissions(t3, "wx");
        if (o2) return o2;
        if (r2) {
          if (!zt.isDir(e2.mode)) return 54;
          if (zt.isRoot(e2) || zt.getPath(e2) === zt.cwd()) return 10;
        } else if (zt.isDir(e2.mode)) return 31;
        return 0;
      }, mayOpen: function(t3, n2) {
        return t3 ? zt.isLink(t3.mode) ? 32 : zt.isDir(t3.mode) && (zt.flagsToPermissionString(n2) !== "r" || n2 & 512) ? 31 : zt.nodePermissions(t3, zt.flagsToPermissionString(n2)) : 44;
      }, MAX_OPEN_FDS: 4096, nextfd: function() {
        for (var e2 = 0; e2 <= zt.MAX_OPEN_FDS; e2++) if (!zt.streams[e2]) return e2;
        throw new zt.ErrnoError(33);
      }, getStreamChecked: function(t3) {
        var e2 = zt.getStream(t3);
        if (!e2) throw new zt.ErrnoError(8);
        return e2;
      }, getStream: function(t3) {
        return zt.streams[t3];
      }, createStream: function(t3, n2) {
        return n2 === void 0 && (n2 = -1), zt.FSStream || (zt.FSStream = function() {
          this.shared = {};
        }, zt.FSStream.prototype = {}, Object.defineProperties(zt.FSStream.prototype, { object: { get: function() {
          return this.node;
        }, set: function(t4) {
          this.node = t4;
        } }, isRead: { get: function() {
          return (this.flags & 2097155) !== 1;
        } }, isWrite: { get: function() {
          return (this.flags & 2097155) !== 0;
        } }, isAppend: { get: function() {
          return this.flags & 1024;
        } }, flags: { get: function() {
          return this.shared.flags;
        }, set: function(t4) {
          this.shared.flags = t4;
        } }, position: { get: function() {
          return this.shared.position;
        }, set: function(t4) {
          this.shared.position = t4;
        } } })), t3 = Object.assign(new zt.FSStream(), t3), n2 == -1 && (n2 = zt.nextfd()), t3.fd = n2, zt.streams[n2] = t3, t3;
      }, closeStream: function(t3) {
        zt.streams[t3] = null;
      }, chrdev_stream_ops: { open: function(t3) {
        var e2 = zt.getDevice(t3.node.rdev);
        t3.stream_ops = e2.stream_ops, t3.stream_ops.open && t3.stream_ops.open(t3);
      }, llseek: function() {
        throw new zt.ErrnoError(70);
      } }, major: function(t3) {
        return t3 >> 8;
      }, minor: function(t3) {
        return t3 & 255;
      }, makedev: function(t3, n2) {
        return t3 << 8 | n2;
      }, registerDevice: function(t3, n2) {
        zt.devices[t3] = { stream_ops: n2 };
      }, getDevice: function(t3) {
        return zt.devices[t3];
      }, getMounts: function(t3) {
        for (var e2 = [], n2 = [t3]; n2.length; ) {
          var r2 = n2.pop();
          e2.push(r2), n2.push.apply(n2, r2.mounts);
        }
        return e2;
      }, syncfs: function(t3, n2) {
        typeof t3 == "function" && (n2 = t3, t3 = false), zt.syncFSRequests++, zt.syncFSRequests > 1 && F("warning: " + zt.syncFSRequests + " FS.syncfs operations in flight at once, probably just doing extra work");
        var e2 = zt.getMounts(zt.root.mount), r2 = 0;
        function o2(e3) {
          return G(zt.syncFSRequests > 0), zt.syncFSRequests--, n2(e3);
        }
        function a3(t4) {
          if (t4) return a3.errored ? void 0 : (a3.errored = true, o2(t4));
          ++r2 >= e2.length && o2(null);
        }
        e2.forEach(function(e3) {
          if (!e3.type.syncfs) return a3(null);
          e3.type.syncfs(e3, t3, a3);
        });
      }, mount: function(t3, n2, r2) {
        if (typeof t3 == "string") throw t3;
        var e2 = r2 === "/", o2 = !r2, a3;
        if (e2 && zt.root) throw new zt.ErrnoError(10);
        if (!e2 && !o2) {
          var i3 = zt.lookupPath(r2, { follow_mount: false });
          if (r2 = i3.path, a3 = i3.node, zt.isMountpoint(a3)) throw new zt.ErrnoError(10);
          if (!zt.isDir(a3.mode)) throw new zt.ErrnoError(54);
        }
        var l3 = { type: t3, opts: n2, mountpoint: r2, mounts: [] }, s2 = t3.mount(l3);
        return s2.mount = l3, l3.root = s2, e2 ? zt.root = s2 : a3 && (a3.mounted = l3, a3.mount && a3.mount.mounts.push(l3)), s2;
      }, unmount: function(t3) {
        var e2 = zt.lookupPath(t3, { follow_mount: false });
        if (!zt.isMountpoint(e2.node)) throw new zt.ErrnoError(28);
        var n2 = e2.node, r2 = n2.mounted, o2 = zt.getMounts(r2);
        Object.keys(zt.nameTable).forEach(function(e3) {
          for (var t4 = zt.nameTable[e3]; t4; ) {
            var n3 = t4.name_next;
            o2.includes(t4.mount) && zt.destroyNode(t4), t4 = n3;
          }
        }), n2.mounted = null;
        var a3 = n2.mount.mounts.indexOf(r2);
        G(a3 !== -1), n2.mount.mounts.splice(a3, 1);
      }, lookup: function(t3, n2) {
        return t3.node_ops.lookup(t3, n2);
      }, mknod: function(t3, n2, r2) {
        var e2 = zt.lookupPath(t3, { parent: true }), o2 = e2.node, a3 = bt.basename(t3);
        if (!a3 || a3 === "." || a3 === "..") throw new zt.ErrnoError(28);
        var i3 = zt.mayCreate(o2, a3);
        if (i3) throw new zt.ErrnoError(i3);
        if (!o2.node_ops.mknod) throw new zt.ErrnoError(63);
        return o2.node_ops.mknod(o2, a3, n2, r2);
      }, create: function(t3, n2) {
        return n2 = n2 !== void 0 ? n2 : 438, n2 &= 4095, n2 |= 32768, zt.mknod(t3, n2, 0);
      }, mkdir: function(t3, n2) {
        return n2 = n2 !== void 0 ? n2 : 511, n2 &= 1023, n2 |= 16384, zt.mknod(t3, n2, 0);
      }, mkdirTree: function(t3, n2) {
        for (var e2 = t3.split("/"), r2 = "", o2 = 0; o2 < e2.length; ++o2) if (e2[o2]) {
          r2 += "/" + e2[o2];
          try {
            zt.mkdir(r2, n2);
          } catch (e3) {
            if (e3.errno != 20) throw e3;
          }
        }
      }, mkdev: function(t3, n2, r2) {
        return typeof r2 == "undefined" && (r2 = n2, n2 = 438), n2 |= 8192, zt.mknod(t3, n2, r2);
      }, symlink: function(t3, n2) {
        if (!Rt.resolve(t3)) throw new zt.ErrnoError(44);
        var e2 = zt.lookupPath(n2, { parent: true }), r2 = e2.node;
        if (!r2) throw new zt.ErrnoError(44);
        var o2 = bt.basename(n2), a3 = zt.mayCreate(r2, o2);
        if (a3) throw new zt.ErrnoError(a3);
        if (!r2.node_ops.symlink) throw new zt.ErrnoError(63);
        return r2.node_ops.symlink(r2, o2, t3);
      }, rename: function(t3, n2) {
        var e2 = bt.dirname(t3), r2 = bt.dirname(n2), o2 = bt.basename(t3), a3 = bt.basename(n2), i3, l3, s2;
        if (i3 = zt.lookupPath(t3, { parent: true }), l3 = i3.node, i3 = zt.lookupPath(n2, { parent: true }), s2 = i3.node, !l3 || !s2) throw new zt.ErrnoError(44);
        if (l3.mount !== s2.mount) throw new zt.ErrnoError(75);
        var u2 = zt.lookupNode(l3, o2), c2 = Rt.relative(t3, r2);
        if (c2.charAt(0) !== ".") throw new zt.ErrnoError(28);
        if (c2 = Rt.relative(n2, e2), c2.charAt(0) !== ".") throw new zt.ErrnoError(55);
        var d3;
        try {
          d3 = zt.lookupNode(s2, a3);
        } catch (e3) {
        }
        if (u2 !== d3) {
          var m2 = zt.isDir(u2.mode), p2 = zt.mayDelete(l3, o2, m2);
          if (p2) throw new zt.ErrnoError(p2);
          if (p2 = d3 ? zt.mayDelete(s2, a3, m2) : zt.mayCreate(s2, a3), p2) throw new zt.ErrnoError(p2);
          if (!l3.node_ops.rename) throw new zt.ErrnoError(63);
          if (zt.isMountpoint(u2) || d3 && zt.isMountpoint(d3)) throw new zt.ErrnoError(10);
          if (s2 !== l3 && (p2 = zt.nodePermissions(l3, "w"), p2)) throw new zt.ErrnoError(p2);
          zt.hashRemoveNode(u2);
          try {
            l3.node_ops.rename(u2, s2, a3);
          } catch (e3) {
            throw e3;
          } finally {
            zt.hashAddNode(u2);
          }
        }
      }, rmdir: function(t3) {
        var e2 = zt.lookupPath(t3, { parent: true }), n2 = e2.node, r2 = bt.basename(t3), o2 = zt.lookupNode(n2, r2), a3 = zt.mayDelete(n2, r2, true);
        if (a3) throw new zt.ErrnoError(a3);
        if (!n2.node_ops.rmdir) throw new zt.ErrnoError(63);
        if (zt.isMountpoint(o2)) throw new zt.ErrnoError(10);
        n2.node_ops.rmdir(n2, r2), zt.destroyNode(o2);
      }, readdir: function(t3) {
        var e2 = zt.lookupPath(t3, { follow: true }), n2 = e2.node;
        if (!n2.node_ops.readdir) throw new zt.ErrnoError(54);
        return n2.node_ops.readdir(n2);
      }, unlink: function(t3) {
        var e2 = zt.lookupPath(t3, { parent: true }), n2 = e2.node;
        if (!n2) throw new zt.ErrnoError(44);
        var r2 = bt.basename(t3), o2 = zt.lookupNode(n2, r2), a3 = zt.mayDelete(n2, r2, false);
        if (a3) throw new zt.ErrnoError(a3);
        if (!n2.node_ops.unlink) throw new zt.ErrnoError(63);
        if (zt.isMountpoint(o2)) throw new zt.ErrnoError(10);
        n2.node_ops.unlink(n2, r2), zt.destroyNode(o2);
      }, readlink: function(t3) {
        var e2 = zt.lookupPath(t3), n2 = e2.node;
        if (!n2) throw new zt.ErrnoError(44);
        if (!n2.node_ops.readlink) throw new zt.ErrnoError(28);
        return Rt.resolve(zt.getPath(n2.parent), n2.node_ops.readlink(n2));
      }, stat: function(t3, n2) {
        var e2 = zt.lookupPath(t3, { follow: !n2 }), r2 = e2.node;
        if (!r2) throw new zt.ErrnoError(44);
        if (!r2.node_ops.getattr) throw new zt.ErrnoError(63);
        return r2.node_ops.getattr(r2);
      }, lstat: function(t3) {
        return zt.stat(t3, true);
      }, chmod: function(t3, n2, r2) {
        var e2;
        if (typeof t3 == "string") {
          var o2 = zt.lookupPath(t3, { follow: !r2 });
          e2 = o2.node;
        } else e2 = t3;
        if (!e2.node_ops.setattr) throw new zt.ErrnoError(63);
        e2.node_ops.setattr(e2, { mode: n2 & 4095 | e2.mode & -4096, timestamp: Date.now() });
      }, lchmod: function(t3, n2) {
        zt.chmod(t3, n2, true);
      }, fchmod: function(t3, n2) {
        var e2 = zt.getStreamChecked(t3);
        zt.chmod(e2.node, n2);
      }, chown: function(t3, n2, r2, o2) {
        var e2;
        if (typeof t3 == "string") {
          var a3 = zt.lookupPath(t3, { follow: !o2 });
          e2 = a3.node;
        } else e2 = t3;
        if (!e2.node_ops.setattr) throw new zt.ErrnoError(63);
        e2.node_ops.setattr(e2, { timestamp: Date.now() });
      }, lchown: function(t3, n2, r2) {
        zt.chown(t3, n2, r2, true);
      }, fchown: function(t3, n2, r2) {
        var e2 = zt.getStreamChecked(t3);
        zt.chown(e2.node, n2, r2);
      }, truncate: function(t3, n2) {
        if (n2 < 0) throw new zt.ErrnoError(28);
        var e2;
        if (typeof t3 == "string") {
          var r2 = zt.lookupPath(t3, { follow: true });
          e2 = r2.node;
        } else e2 = t3;
        if (!e2.node_ops.setattr) throw new zt.ErrnoError(63);
        if (zt.isDir(e2.mode)) throw new zt.ErrnoError(31);
        if (!zt.isFile(e2.mode)) throw new zt.ErrnoError(28);
        var o2 = zt.nodePermissions(e2, "w");
        if (o2) throw new zt.ErrnoError(o2);
        e2.node_ops.setattr(e2, { size: n2, timestamp: Date.now() });
      }, ftruncate: function(t3, n2) {
        var e2 = zt.getStreamChecked(t3);
        if ((e2.flags & 2097155) === 0) throw new zt.ErrnoError(28);
        zt.truncate(e2.node, n2);
      }, utime: function(t3, n2, r2) {
        var e2 = zt.lookupPath(t3, { follow: true }), o2 = e2.node;
        o2.node_ops.setattr(o2, { timestamp: Math.max(n2, r2) });
      }, open: function(t3, n2, r2) {
        if (t3 === "") throw new zt.ErrnoError(44);
        n2 = typeof n2 == "string" ? Bt(n2) : n2, r2 = typeof r2 == "undefined" ? 438 : r2, n2 & 64 ? r2 = r2 & 4095 | 32768 : r2 = 0;
        var e2;
        if (typeof t3 == "object") e2 = t3;
        else {
          t3 = bt.normalize(t3);
          try {
            var o2 = zt.lookupPath(t3, { follow: !(n2 & 131072) });
            e2 = o2.node;
          } catch (e3) {
          }
        }
        var a3 = false;
        if (n2 & 64) if (e2) {
          if (n2 & 128) throw new zt.ErrnoError(20);
        } else e2 = zt.mknod(t3, r2, 0), a3 = true;
        if (!e2) throw new zt.ErrnoError(44);
        if (zt.isChrdev(e2.mode) && (n2 &= -513), n2 & 65536 && !zt.isDir(e2.mode)) throw new zt.ErrnoError(54);
        if (!a3) {
          var i3 = zt.mayOpen(e2, n2);
          if (i3) throw new zt.ErrnoError(i3);
        }
        n2 & 512 && !a3 && zt.truncate(e2, 0), n2 &= -131713;
        var l3 = zt.createStream({ node: e2, path: zt.getPath(e2), flags: n2, seekable: true, position: 0, stream_ops: e2.stream_ops, ungotten: [], error: false });
        return l3.stream_ops.open && l3.stream_ops.open(l3), y.logReadFiles && !(n2 & 1) && (zt.readFiles || (zt.readFiles = {}), t3 in zt.readFiles || (zt.readFiles[t3] = 1)), l3;
      }, close: function(t3) {
        if (zt.isClosed(t3)) throw new zt.ErrnoError(8);
        t3.getdents && (t3.getdents = null);
        try {
          t3.stream_ops.close && t3.stream_ops.close(t3);
        } catch (e2) {
          throw e2;
        } finally {
          zt.closeStream(t3.fd);
        }
        t3.fd = null;
      }, isClosed: function(t3) {
        return t3.fd === null;
      }, llseek: function(t3, n2, r2) {
        if (zt.isClosed(t3)) throw new zt.ErrnoError(8);
        if (!t3.seekable || !t3.stream_ops.llseek) throw new zt.ErrnoError(70);
        if (r2 != 0 && r2 != 1 && r2 != 2) throw new zt.ErrnoError(28);
        return t3.position = t3.stream_ops.llseek(t3, n2, r2), t3.ungotten = [], t3.position;
      }, read: function(t3, n2, r2, o2, a3) {
        if (G(r2 >= 0), o2 < 0 || a3 < 0) throw new zt.ErrnoError(28);
        if (zt.isClosed(t3)) throw new zt.ErrnoError(8);
        if ((t3.flags & 2097155) === 1) throw new zt.ErrnoError(8);
        if (zt.isDir(t3.node.mode)) throw new zt.ErrnoError(31);
        if (!t3.stream_ops.read) throw new zt.ErrnoError(28);
        var e2 = typeof a3 != "undefined";
        if (!e2) a3 = t3.position;
        else if (!t3.seekable) throw new zt.ErrnoError(70);
        var i3 = t3.stream_ops.read(t3, n2, r2, o2, a3);
        return e2 || (t3.position += i3), i3;
      }, write: function(t3, n2, r2, o2, a3, i3) {
        if (G(r2 >= 0), o2 < 0 || a3 < 0) throw new zt.ErrnoError(28);
        if (zt.isClosed(t3)) throw new zt.ErrnoError(8);
        if ((t3.flags & 2097155) === 0) throw new zt.ErrnoError(8);
        if (zt.isDir(t3.node.mode)) throw new zt.ErrnoError(31);
        if (!t3.stream_ops.write) throw new zt.ErrnoError(28);
        t3.seekable && t3.flags & 1024 && zt.llseek(t3, 0, 2);
        var e2 = typeof a3 != "undefined";
        if (!e2) a3 = t3.position;
        else if (!t3.seekable) throw new zt.ErrnoError(70);
        var l3 = t3.stream_ops.write(t3, n2, r2, o2, a3, i3);
        return e2 || (t3.position += l3), l3;
      }, allocate: function(t3, n2, r2) {
        if (zt.isClosed(t3)) throw new zt.ErrnoError(8);
        if (n2 < 0 || r2 <= 0) throw new zt.ErrnoError(28);
        if ((t3.flags & 2097155) === 0) throw new zt.ErrnoError(8);
        if (!zt.isFile(t3.node.mode) && !zt.isDir(t3.node.mode)) throw new zt.ErrnoError(43);
        if (!t3.stream_ops.allocate) throw new zt.ErrnoError(138);
        t3.stream_ops.allocate(t3, n2, r2);
      }, mmap: function(t3, n2, r2, o2, a3) {
        if ((o2 & 2) !== 0 && (a3 & 2) === 0 && (t3.flags & 2097155) !== 2) throw new zt.ErrnoError(2);
        if ((t3.flags & 2097155) === 1) throw new zt.ErrnoError(2);
        if (!t3.stream_ops.mmap) throw new zt.ErrnoError(43);
        return t3.stream_ops.mmap(t3, n2, r2, o2, a3);
      }, msync: function(t3, n2, r2, o2, a3) {
        return G(r2 >= 0), t3.stream_ops.msync ? t3.stream_ops.msync(t3, n2, r2, o2, a3) : 0;
      }, munmap: function(t3) {
        return 0;
      }, ioctl: function(t3, n2, r2) {
        if (!t3.stream_ops.ioctl) throw new zt.ErrnoError(59);
        return t3.stream_ops.ioctl(t3, n2, r2);
      }, readFile: function(t3, n2) {
        if (n2 === void 0 && (n2 = {}), n2.flags = n2.flags || 0, n2.encoding = n2.encoding || "binary", n2.encoding !== "utf8" && n2.encoding !== "binary") throw new Error('Invalid encoding type "' + n2.encoding + '"');
        var e2, r2 = zt.open(t3, n2.flags), o2 = zt.stat(t3), a3 = o2.size, i3 = new Uint8Array(a3);
        return zt.read(r2, i3, 0, a3, 0), n2.encoding === "utf8" ? e2 = Et(i3, 0) : n2.encoding === "binary" && (e2 = i3), zt.close(r2), e2;
      }, writeFile: function(t3, n2, r2) {
        r2 === void 0 && (r2 = {}), r2.flags = r2.flags || 577;
        var e2 = zt.open(t3, r2.flags, r2.mode);
        if (typeof n2 == "string") {
          var o2 = new Uint8Array(It(n2) + 1), a3 = Tt(n2, o2, 0, o2.length);
          zt.write(e2, o2, 0, a3, void 0, r2.canOwn);
        } else if (ArrayBuffer.isView(n2)) zt.write(e2, n2, 0, n2.byteLength, void 0, r2.canOwn);
        else throw new Error("Unsupported data type");
        zt.close(e2);
      }, cwd: function() {
        return zt.currentPath;
      }, chdir: function(t3) {
        var e2 = zt.lookupPath(t3, { follow: true });
        if (e2.node === null) throw new zt.ErrnoError(44);
        if (!zt.isDir(e2.node.mode)) throw new zt.ErrnoError(54);
        var n2 = zt.nodePermissions(e2.node, "x");
        if (n2) throw new zt.ErrnoError(n2);
        zt.currentPath = e2.path;
      }, createDefaultDirectories: function() {
        zt.mkdir("/tmp"), zt.mkdir("/home"), zt.mkdir("/home/web_user");
      }, createDefaultDevices: function() {
        zt.mkdir("/dev"), zt.registerDevice(zt.makedev(1, 3), { read: function() {
          return 0;
        }, write: function(t4, n3, r2, o2, a3) {
          return o2;
        } }), zt.mkdev("/dev/null", zt.makedev(1, 3)), $t.register(zt.makedev(5, 0), $t.default_tty_ops), $t.register(zt.makedev(6, 0), $t.default_tty1_ops), zt.mkdev("/dev/tty", zt.makedev(5, 0)), zt.mkdev("/dev/tty1", zt.makedev(6, 0));
        var e2 = new Uint8Array(1024), t3 = 0, n2 = function() {
          return t3 === 0 && (t3 = St(e2).byteLength), e2[--t3];
        };
        zt.createDevice("/dev", "random", n2), zt.createDevice("/dev", "urandom", n2), zt.mkdir("/dev/shm"), zt.mkdir("/dev/shm/tmp");
      }, createSpecialDirectories: function() {
        zt.mkdir("/proc");
        var e2 = zt.mkdir("/proc/self");
        zt.mkdir("/proc/self/fd"), zt.mount({ mount: function() {
          var t3 = zt.createNode(e2, "fd", 16895, 73);
          return t3.node_ops = { lookup: function(t4, n2) {
            var e3 = +n2, r2 = zt.getStreamChecked(e3), o2 = { parent: null, mount: { mountpoint: "fake" }, node_ops: { readlink: function() {
              return r2.path;
            } } };
            return o2.parent = o2, o2;
          } }, t3;
        } }, {}, "/proc/self/fd");
      }, createStandardStreams: function() {
        y.stdin ? zt.createDevice("/dev", "stdin", y.stdin) : zt.symlink("/dev/tty", "/dev/stdin"), y.stdout ? zt.createDevice("/dev", "stdout", null, y.stdout) : zt.symlink("/dev/tty", "/dev/stdout"), y.stderr ? zt.createDevice("/dev", "stderr", null, y.stderr) : zt.symlink("/dev/tty1", "/dev/stderr");
        var e2 = zt.open("/dev/stdin", 0), t3 = zt.open("/dev/stdout", 1), n2 = zt.open("/dev/stderr", 1);
        G(e2.fd === 0, "invalid handle for stdin (" + e2.fd + ")"), G(t3.fd === 1, "invalid handle for stdout (" + t3.fd + ")"), G(n2.fd === 2, "invalid handle for stderr (" + n2.fd + ")");
      }, ensureErrnoError: function() {
        zt.ErrnoError || (zt.ErrnoError = function(t3, n2) {
          this.name = "ErrnoError", this.node = n2, this.setErrno = function(e2) {
            this.errno = e2;
            for (var t4 in Vt) if (Vt[t4] === e2) {
              this.code = t4;
              break;
            }
          }, this.setErrno(t3), this.message = Ut[t3], this.stack && (Object.defineProperty(this, "stack", { value: new Error().stack, writable: true }), this.stack = Gt(this.stack));
        }, zt.ErrnoError.prototype = new Error(), zt.ErrnoError.prototype.constructor = zt.ErrnoError, [44].forEach(function(e2) {
          zt.genericErrors[e2] = new zt.ErrnoError(e2), zt.genericErrors[e2].stack = "<generic error, no stack>";
        }));
      }, staticInit: function() {
        zt.ensureErrnoError(), zt.nameTable = new Array(4096), zt.mount(Mt, {}, "/"), zt.createDefaultDirectories(), zt.createDefaultDevices(), zt.createSpecialDirectories(), zt.filesystems = { MEMFS: Mt, IDBFS: qt };
      }, init: function(t3, n2, r2) {
        G(!zt.init.initialized, "FS.init was previously called. If you want to initialize later with custom parameters, remove any earlier calls (note that one is automatically added to the generated code)"), zt.init.initialized = true, zt.ensureErrnoError(), y.stdin = t3 || y.stdin, y.stdout = n2 || y.stdout, y.stderr = r2 || y.stderr, zt.createStandardStreams();
      }, quit: function() {
        zt.init.initialized = false, Fi(0);
        for (var e2 = 0; e2 < zt.streams.length; e2++) {
          var t3 = zt.streams[e2];
          t3 && zt.close(t3);
        }
      }, findObject: function(t3, n2) {
        var e2 = zt.analyzePath(t3, n2);
        return e2.exists ? e2.object : null;
      }, analyzePath: function(t3, n2) {
        try {
          var e2 = zt.lookupPath(t3, { follow: !n2 });
          t3 = e2.path;
        } catch (e3) {
        }
        var r2 = { isRoot: false, exists: false, error: 0, name: null, path: null, object: null, parentExists: false, parentPath: null, parentObject: null };
        try {
          var e2 = zt.lookupPath(t3, { parent: true });
          r2.parentExists = true, r2.parentPath = e2.path, r2.parentObject = e2.node, r2.name = bt.basename(t3), e2 = zt.lookupPath(t3, { follow: !n2 }), r2.exists = true, r2.path = e2.path, r2.object = e2.node, r2.name = e2.node.name, r2.isRoot = e2.path === "/";
        } catch (e3) {
          r2.error = e3.errno;
        }
        return r2;
      }, createPath: function(t3, n2, r2, o2) {
        t3 = typeof t3 == "string" ? t3 : zt.getPath(t3);
        for (var e2 = n2.split("/").reverse(); e2.length; ) {
          var a3 = e2.pop();
          if (a3) {
            var i3 = bt.join2(t3, a3);
            try {
              zt.mkdir(i3);
            } catch (e3) {
            }
            t3 = i3;
          }
        }
        return i3;
      }, createFile: function(t3, n2, r2, o2, a3) {
        var e2 = bt.join2(typeof t3 == "string" ? t3 : zt.getPath(t3), n2), i3 = Wt(o2, a3);
        return zt.create(e2, i3);
      }, createDataFile: function(t3, n2, r2, o2, a3, i3) {
        var e2 = n2;
        t3 && (t3 = typeof t3 == "string" ? t3 : zt.getPath(t3), e2 = n2 ? bt.join2(t3, n2) : t3);
        var l3 = Wt(o2, a3), s2 = zt.create(e2, l3);
        if (r2) {
          if (typeof r2 == "string") {
            for (var u2 = new Array(r2.length), c2 = 0, d3 = r2.length; c2 < d3; ++c2) u2[c2] = r2.charCodeAt(c2);
            r2 = u2;
          }
          zt.chmod(s2, l3 | 146);
          var m2 = zt.open(s2, 577);
          zt.write(m2, r2, 0, r2.length, 0, i3), zt.close(m2), zt.chmod(s2, l3);
        }
        return s2;
      }, createDevice: function(t3, n2, r2, o2) {
        var e2 = bt.join2(typeof t3 == "string" ? t3 : zt.getPath(t3), n2), a3 = Wt(!!r2, !!o2);
        zt.createDevice.major || (zt.createDevice.major = 64);
        var i3 = zt.makedev(zt.createDevice.major++, 0);
        return zt.registerDevice(i3, { open: function(t4) {
          t4.seekable = false;
        }, close: function(t4) {
          o2 && o2.buffer && o2.buffer.length && o2(10);
        }, read: function(t4, n3, o3, a4, i4) {
          for (var e3 = 0, l3 = 0; l3 < a4; l3++) {
            var s2;
            try {
              s2 = r2();
            } catch (e4) {
              throw new zt.ErrnoError(29);
            }
            if (s2 === void 0 && e3 === 0) throw new zt.ErrnoError(6);
            if (s2 == null) break;
            e3++, n3[o3 + l3] = s2;
          }
          return e3 && (t4.node.timestamp = Date.now()), e3;
        }, write: function(t4, n3, r3, a4, i4) {
          for (var e3 = 0; e3 < a4; e3++) try {
            o2(n3[r3 + e3]);
          } catch (e4) {
            throw new zt.ErrnoError(29);
          }
          return a4 && (t4.node.timestamp = Date.now()), e3;
        } }), zt.mkdev(e2, a3, i3);
      }, forceLoadFile: function(t3) {
        if (t3.isDevice || t3.isFolder || t3.link || t3.contents) return true;
        if (typeof XMLHttpRequest != "undefined") throw new Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
        if (P) try {
          t3.contents = Dt(P(t3.url), true), t3.usedBytes = t3.contents.length;
        } catch (e2) {
          throw new zt.ErrnoError(29);
        }
        else throw new Error("Cannot load without read() or XMLHttpRequest.");
      }, createLazyFile: function(t3, n2, r2, o2, a3) {
        function e2() {
          this.lengthKnown = false, this.chunks = [];
        }
        if (e2.prototype.get = function(t4) {
          if (!(t4 > this.length - 1 || t4 < 0)) {
            var e3 = t4 % this.chunkSize, n3 = t4 / this.chunkSize | 0;
            return this.getter(n3)[e3];
          }
        }, e2.prototype.setDataGetter = function(t4) {
          this.getter = t4;
        }, e2.prototype.cacheLength = function() {
          var e3 = new XMLHttpRequest();
          if (e3.open("HEAD", r2, false), e3.send(null), !(e3.status >= 200 && e3.status < 300 || e3.status === 304)) throw new Error("Couldn't load " + r2 + ". Status: " + e3.status);
          var t4 = Number(e3.getResponseHeader("Content-length")), n3, o3 = (n3 = e3.getResponseHeader("Accept-Ranges")) && n3 === "bytes", a4 = (n3 = e3.getResponseHeader("Content-Encoding")) && n3 === "gzip", i4 = 1024 * 1024;
          o3 || (i4 = t4);
          var l3 = function(n4, o4) {
            if (n4 > o4) throw new Error("invalid range (" + n4 + ", " + o4 + ") or no bytes requested!");
            if (o4 > t4 - 1) throw new Error("only " + t4 + " bytes available! programmer error!");
            var e4 = new XMLHttpRequest();
            if (e4.open("GET", r2, false), t4 !== i4 && e4.setRequestHeader("Range", "bytes=" + n4 + "-" + o4), e4.responseType = "arraybuffer", e4.overrideMimeType && e4.overrideMimeType("text/plain; charset=x-user-defined"), e4.send(null), !(e4.status >= 200 && e4.status < 300 || e4.status === 304)) throw new Error("Couldn't load " + r2 + ". Status: " + e4.status);
            return e4.response !== void 0 ? new Uint8Array(e4.response || []) : Dt(e4.responseText || "", true);
          }, s3 = this;
          s3.setDataGetter(function(e4) {
            var n4 = e4 * i4, r3 = (e4 + 1) * i4 - 1;
            if (r3 = Math.min(r3, t4 - 1), typeof s3.chunks[e4] == "undefined" && (s3.chunks[e4] = l3(n4, r3)), typeof s3.chunks[e4] == "undefined") throw new Error("doXHR failed!");
            return s3.chunks[e4];
          }), (a4 || !t4) && (i4 = t4 = 1, t4 = this.getter(0).length, i4 = t4, A("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = t4, this._chunkSize = i4, this.lengthKnown = true;
        }, typeof XMLHttpRequest != "undefined") {
          if (!k) throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
          var i3 = new e2();
          Object.defineProperties(i3, { length: { get: function() {
            return this.lengthKnown || this.cacheLength(), this._length;
          } }, chunkSize: { get: function() {
            return this.lengthKnown || this.cacheLength(), this._chunkSize;
          } } });
          var s2 = { isDevice: false, contents: i3 };
        } else var s2 = { isDevice: false, url: r2 };
        var u2 = zt.createFile(t3, n2, s2, o2, a3);
        s2.contents ? u2.contents = s2.contents : s2.url && (u2.contents = null, u2.url = s2.url), Object.defineProperties(u2, { usedBytes: { get: function() {
          return this.contents.length;
        } } });
        var c2 = {}, d3 = Object.keys(u2.stream_ops);
        d3.forEach(function(e3) {
          var t4 = u2.stream_ops[e3];
          c2[e3] = function() {
            return zt.forceLoadFile(u2), t4.apply(null, arguments);
          };
        });
        function m2(e3, t4, n3, r3, o3) {
          var a4 = e3.node.contents;
          if (o3 >= a4.length) return 0;
          var i4 = Math.min(a4.length - o3, r3);
          if (G(i4 >= 0), a4.slice) for (var l3 = 0; l3 < i4; l3++) t4[n3 + l3] = a4[o3 + l3];
          else for (var l3 = 0; l3 < i4; l3++) t4[n3 + l3] = a4.get(o3 + l3);
          return i4;
        }
        return c2.read = function(e3, t4, n3, r3, o3) {
          return zt.forceLoadFile(u2), m2(e3, t4, n3, r3, o3);
        }, c2.mmap = function(e3, t4, n3, r3, o3) {
          zt.forceLoadFile(u2);
          var a4 = Nt(t4);
          if (!a4) throw new zt.ErrnoError(48);
          return m2(e3, l2(), a4, t4, n3), { ptr: a4, allocated: true };
        }, u2.stream_ops = c2, u2;
      }, absolutePath: function() {
        ke("FS.absolutePath has been removed; use PATH_FS.resolve instead");
      }, createFolder: function() {
        ke("FS.createFolder has been removed; use FS.mkdir instead");
      }, createLink: function() {
        ke("FS.createLink has been removed; use FS.symlink instead");
      }, joinPath: function() {
        ke("FS.joinPath has been removed; use PATH.join instead");
      }, mmapAlloc: function() {
        ke("FS.mmapAlloc has been replaced by the top level function mmapAlloc");
      }, standardizePath: function() {
        ke("FS.standardizePath has been removed; use PATH.normalize instead");
      } }, jt = function(t3, n2) {
        return G(typeof t3 == "number"), t3 ? Et(d2(), t3, n2) : "";
      }, Kt = { DEFAULT_POLLMASK: 5, calculateAt: function(t3, n2, r2) {
        if (bt.isAbs(n2)) return n2;
        var e2;
        if (t3 === -100) e2 = zt.cwd();
        else {
          var o2 = Kt.getStreamFromFD(t3);
          e2 = o2.path;
        }
        if (n2.length == 0) {
          if (!r2) throw new zt.ErrnoError(44);
          return e2;
        }
        return bt.join2(e2, n2);
      }, doStat: function(t3, n2, r2) {
        try {
          var e2 = t3(n2);
        } catch (e3) {
          if (e3 && e3.node && bt.normalize(n2) !== bt.normalize(zt.getPath(e3.node))) return -54;
          throw e3;
        }
        _()[r2 >> 2] = e2.dev, _()[r2 + 4 >> 2] = e2.mode, f()[r2 + 8 >> 2] = e2.nlink, _()[r2 + 12 >> 2] = e2.uid, _()[r2 + 16 >> 2] = e2.gid, _()[r2 + 20 >> 2] = e2.rdev, Z[r2 + 24 >> 3] = BigInt(e2.size), _()[r2 + 32 >> 2] = 4096, _()[r2 + 36 >> 2] = e2.blocks;
        var o2 = e2.atime.getTime(), a3 = e2.mtime.getTime(), i3 = e2.ctime.getTime();
        return Z[r2 + 40 >> 3] = BigInt(Math.floor(o2 / 1e3)), f()[r2 + 48 >> 2] = o2 % 1e3 * 1e3, Z[r2 + 56 >> 3] = BigInt(Math.floor(a3 / 1e3)), f()[r2 + 64 >> 2] = a3 % 1e3 * 1e3, Z[r2 + 72 >> 3] = BigInt(Math.floor(i3 / 1e3)), f()[r2 + 80 >> 2] = i3 % 1e3 * 1e3, Z[r2 + 88 >> 3] = BigInt(e2.ino), 0;
      }, doMsync: function(t3, n2, r2, o2, a3) {
        if (!zt.isFile(n2.node.mode)) throw new zt.ErrnoError(43);
        if (o2 & 2) return 0;
        var e2 = d2().slice(t3, t3 + r2);
        zt.msync(n2, e2, a3, r2, o2);
      }, varargs: void 0, get: function() {
        G(Kt.varargs != null), Kt.varargs += 4;
        var e2 = _()[Kt.varargs - 4 >> 2];
        return e2;
      }, getStr: function(t3) {
        var e2 = jt(t3);
        return e2;
      }, getStreamFromFD: function(t3) {
        var e2 = zt.getStreamChecked(t3);
        return e2;
      } };
      function Qt(e2) {
        if (D) return Ea(1, 1, e2);
        H = e2, me() || (en.terminateAllThreads(), y.onExit && y.onExit(e2), V = true), L(e2, new pt(e2));
      }
      var Xt = function(t3, n2) {
        if (H = t3, Vs(), D) throw G(!n2), rn(t3), "unwind";
        if (me() && !n2) {
          var e2 = "program exited (with status: " + t3 + "), but keepRuntimeAlive() is set (counter=" + de + ") due to an async operation, so halting execution but not exiting the runtime or preventing further async execution (you can use emscripten_force_exit, if you want to force a true shutdown)";
          b(e2), F(e2);
        }
        Qt(t3);
      }, Yt = Xt, Jt = function(t3) {
        return G(typeof t3 == "number"), t3 >>>= 0, "0x" + t3.toString(16).padStart(8, "0");
      }, Zt = function(t3) {
        if (t3 instanceof pt || t3 == "unwind") return H;
        ie(), t3 instanceof WebAssembly.RuntimeError && ll() <= 0 && F("Stack overflow detected.  You can try increasing -sSTACK_SIZE (currently set to 10485760)"), L(1, t3);
      }, en = { unusedWorkers: [], runningWorkers: [], tlsInitFunctions: [], pthreads: {}, nextWorkerID: 1, debugInit: function() {
        function e2() {
          var e3 = 0;
          return ce && typeof Mi != "undefined" && (e3 = Mi()), "w:" + (y.workerID || 0) + ",t:" + Jt(e3) + ": ";
        }
        var t3 = ze;
        ze = function(r2) {
          return t3(e2() + r2);
        };
      }, init: function() {
        en.debugInit(), D ? en.initWorker() : en.initMainThread();
      }, initMainThread: function() {
        for (var e2 = 20; e2--; ) en.allocateUnusedWorker();
        ge(function() {
          Le("loading-workers"), en.loadWasmModuleToAllWorkers(function() {
            return Ee("loading-workers");
          });
        });
      }, initWorker: function() {
        B = false;
      }, setExitStatus: function(t3) {
        H = t3;
      }, terminateAllThreads__deps: ["$terminateWorker"], terminateAllThreads: function() {
        G(!D, "Internal Error! terminateAllThreads() can only ever be called from main application thread!");
        for (var e2 of en.runningWorkers) _t(e2);
        for (var e2 of en.unusedWorkers) _t(e2);
        en.unusedWorkers = [], en.runningWorkers = [], en.pthreads = [];
      }, returnWorkerToPool: function(t3) {
        var e2 = t3.pthread_ptr;
        delete en.pthreads[e2], en.unusedWorkers.push(t3), en.runningWorkers.splice(en.runningWorkers.indexOf(t3), 1), t3.pthread_ptr = 0, Xi(e2);
      }, receiveObjectTransfer: function(t3) {
      }, threadInitTLS: function() {
        en.tlsInitFunctions.forEach(function(e2) {
          return e2();
        });
      }, loadWasmModuleToWorker: function(o2) {
        return new (u || (u = n("Promise")))(function(n2) {
          o2.addMessageListener("cmd", function(e2) {
            var t3 = e2, r3 = t3.cmd;
            if (t3.targetThread && t3.targetThread != Mi()) {
              var a4 = en.pthreads[t3.targetThread];
              a4 ? a4.postMessage(babelHelpers.extends({}, t3, { type: "cmd" }), t3.transferList) : F('Internal error! Worker sent a message "' + r3 + '" to target pthread ' + t3.targetThread + ", but that thread no longer exists!");
              return;
            }
            r3 === "checkMailbox" ? Vo() : r3 === "spawnThread" ? Ct(t3) : r3 === "cleanupThread" ? ht(t3.thread) : r3 === "killThread" ? ft(t3.thread) : r3 === "cancelThread" ? gt(t3.thread) : r3 === "loaded" ? (o2.loaded = true, n2(o2)) : r3 === "alert" ? alert("Thread " + t3.threadId + ": " + t3.text) : t3.target === "setimmediate" ? o2.postMessage(babelHelpers.extends({}, t3, { type: "cmd" })) : r3 === "callHandler" ? y[t3.handler].apply(y, t3.args) : r3 && F("worker sent an unknown command " + r3);
          }), o2.addMessageListener("waWasmWorkerCompatibleCallback", function(t3) {
            var n3 = t3.type, r3 = t3.__name, o3 = babelHelpers.objectWithoutPropertiesLoose(t3, e);
            i2.WhatsAppVoipWasmWorkerCompatibleCallbacks[r3](o3);
          }), o2.onerror = function(e2) {
            var t3 = "worker sent an error!";
            throw o2.pthread_ptr && (t3 = "Pthread " + Jt(o2.pthread_ptr) + " sent an error!"), F(t3 + " " + e2.filename + ":" + e2.lineno + ": " + e2.message), e2;
          }, G(W instanceof WebAssembly.Memory, "WebAssembly memory should have been loaded by now!"), G(U instanceof WebAssembly.Module, "WebAssembly Module should have been loaded by now!");
          var r2 = [], a3 = ["onExit", "onAbort", "print", "printErr"];
          for (var l3 of a3) Object.prototype.hasOwnProperty.call(y, l3) && r2.push(l3);
          o2.workerID = en.nextWorkerID++, o2.postMessage({ cmd: "load", handlers: r2, urlOrBlob: y.mainScriptUrlOrBlob || t2, wasmMemory: W, wasmModule: U, workerID: o2.workerID, type: "cmd" });
        });
      }, loadWasmModuleToAllWorkers: function(t3) {
        if (D) return t3();
        var e2 = (u || (u = n("Promise"))).all(en.unusedWorkers.map(en.loadWasmModuleToWorker));
        e2.then(t3);
      }, allocateUnusedWorker: function() {
        var e2, t3 = o("WorkerBundleResource").createDedicatedWebWorker(r("WAWebVoipWebWasmWorkerResource"));
        e2 = new (o("WorkerMessagePort")).WorkerMessagePort(t3, "WAWebVoipWebWasmWorker"), o("WorkerClient").init(e2), en.unusedWorkers.push(e2);
      }, getNewWorker: function() {
        return en.unusedWorkers.length == 0 && (F("Tried to spawn a new thread, but the thread pool is exhausted.\nThis might result in a deadlock unless some threads eventually exit or the code explicitly breaks out to the event loop.\nIf you want to increase the pool size, use setting `-sPTHREAD_POOL_SIZE=...`.\nIf you want to throw an explicit error instead of the risk of deadlocking in those cases, use setting `-sPTHREAD_POOL_SIZE_STRICT=2`."), en.allocateUnusedWorker(), en.loadWasmModuleToWorker(en.unusedWorkers[0])), en.unusedWorkers.pop();
      } };
      y.PThread = en;
      var tn = function(t3) {
        for (; t3.length > 0; ) t3.shift()(y);
      };
      function nn() {
        var e2 = Mi(), t3 = _()[e2 + 52 >> 2], n2 = _()[e2 + 56 >> 2], r2 = t3 - n2;
        G(t3 != 0), G(r2 != 0), G(t3 > r2, "stackHigh must be higher then stackLow"), nl(t3, r2), al(t3), ae();
      }
      y.establishStackSpace = nn;
      function rn(e2) {
        if (D) return Ea(2, 0, e2);
        Yt(e2);
      }
      var on = function(t3) {
        var e2 = ol(), n2 = t3();
        return al(e2), n2;
      }, an = function(t3) {
        return on(function() {
          var e2 = il(4), n2 = il(4);
          cl(t3, e2, n2);
          var r2 = f()[e2 >> 2], o2 = f()[n2 >> 2], a3 = jt(r2);
          Pi(r2);
          var i3;
          return o2 && (i3 = jt(o2), Pi(o2)), [a3, i3];
        });
      };
      function ln(e2) {
        return an(e2);
      }
      y.getExceptionMessage = ln;
      var sn = function(t3) {
        return oe.get(t3);
      };
      function un(e2, t3) {
        var n2 = sn(e2)(t3);
        ie();
        function r2(e3) {
          me() ? en.setExitStatus(e3) : Yi(e3);
        }
        r2(n2);
      }
      y.invokeEntryPoint = un;
      function cn(e2) {
        en.tlsInitFunctions.push(e2);
      }
      var dn = function(t3) {
        dn.shown || (dn.shown = {}), dn.shown[t3] || (dn.shown[t3] = 1, F(t3));
      };
      function mn() {
        F("missing function: _ZN6webrtc14RTPVideoHeaderC1ERKS0_"), ke(-1);
      }
      function pn() {
        F("missing function: _ZN6webrtc14RTPVideoHeaderC1Ev"), ke(-1);
      }
      function _n() {
        F("missing function: _ZN6webrtc14RTPVideoHeaderD1Ev"), ke(-1);
      }
      function fn() {
        F("missing function: _ZN6webrtc18EncodedImageBuffer6CreateEm"), ke(-1);
      }
      var gn = function(t3, n2, r2, o2) {
        ke("Assertion failed: " + jt(t3) + ", at: " + [n2 ? jt(n2) : "unknown filename", r2, o2 ? jt(o2) : "unknown function"]);
      }, hn = [], yn = 0;
      function Cn(e2) {
        var t3 = new Sn(e2);
        return t3.get_caught() || (t3.set_caught(true), yn--), t3.set_rethrown(false), hn.push(t3), ul(t3.excPtr), t3.get_exception_ptr();
      }
      var bn = 0;
      function vn() {
        Zi(0, 0), G(hn.length > 0);
        var e2 = hn.pop();
        sl(e2.excPtr), bn = 0;
      }
      function Sn(e2) {
        this.excPtr = e2, this.ptr = e2 - 24, this.set_type = function(e3) {
          f()[this.ptr + 4 >> 2] = e3;
        }, this.get_type = function() {
          return f()[this.ptr + 4 >> 2];
        }, this.set_destructor = function(e3) {
          f()[this.ptr + 8 >> 2] = e3;
        }, this.get_destructor = function() {
          return f()[this.ptr + 8 >> 2];
        }, this.set_caught = function(e3) {
          e3 = e3 ? 1 : 0, l2()[this.ptr + 12 >> 0] = e3;
        }, this.get_caught = function() {
          return l2()[this.ptr + 12 >> 0] != 0;
        }, this.set_rethrown = function(e3) {
          e3 = e3 ? 1 : 0, l2()[this.ptr + 13 >> 0] = e3;
        }, this.get_rethrown = function() {
          return l2()[this.ptr + 13 >> 0] != 0;
        }, this.init = function(e3, t3) {
          this.set_adjusted_ptr(0), this.set_type(e3), this.set_destructor(t3);
        }, this.set_adjusted_ptr = function(e3) {
          f()[this.ptr + 16 >> 2] = e3;
        }, this.get_adjusted_ptr = function() {
          return f()[this.ptr + 16 >> 2];
        }, this.get_exception_ptr = function() {
          var e3 = ml(this.get_type());
          if (e3) return f()[this.excPtr >> 2];
          var t3 = this.get_adjusted_ptr();
          return t3 !== 0 ? t3 : this.excPtr;
        };
      }
      function Rn(e2) {
        throw bn || (bn = new Ne(e2)), bn;
      }
      var Ln = function(t3) {
        var e2 = bn && bn.excPtr;
        if (!e2) return el(0), 0;
        var n2 = new Sn(e2);
        n2.set_adjusted_ptr(e2);
        var r2 = n2.get_type();
        if (!r2) return el(0), e2;
        for (var o2 in t3) {
          var a3 = t3[o2];
          if (a3 === 0 || a3 === r2) break;
          var i3 = n2.ptr + 16;
          if (dl(a3, r2, i3)) return el(a3), e2;
        }
        return el(r2), e2;
      }, En = function() {
        return Ln([]);
      }, kn = function(t3) {
        return Ln([t3]);
      }, In = function(t3, n2) {
        return Ln([t3, n2]);
      };
      function Tn(e2) {
        var t3 = new Sn(e2).get_exception_ptr();
        return t3;
      }
      function Dn() {
        var e2 = hn.pop();
        e2 || ke("no exception to throw");
        var t3 = e2.excPtr;
        throw e2.get_rethrown() || (hn.push(e2), e2.set_rethrown(true), e2.set_caught(false), yn++), bn = new Ne(t3), bn;
      }
      function xn(e2, t3, n2) {
        var r2 = new Sn(e2);
        throw r2.init(t3, n2), bn = new Ne(e2), yn++, bn;
      }
      function $n() {
        return yn;
      }
      function Pn(e2) {
        Ui(e2, !k, 1, !E, 10485760, false), en.threadInitTLS();
      }
      function Nn(e2) {
        D ? postMessage({ cmd: "cleanupThread", thread: e2, type: "cmd" }) : ht(e2);
      }
      function Mn(e2, t3, n2, r2) {
        return D ? Ea(3, 1, e2, t3, n2, r2) : wn(e2, t3, n2, r2);
      }
      function wn(e2, t3, n2, r2) {
        if (typeof SharedArrayBuffer == "undefined") return F("Current environment does not support SharedArrayBuffer, pthreads are not available!"), 6;
        var o2 = [], a3 = 0;
        if (D && (o2.length === 0 || a3)) return Mn(e2, t3, n2, r2);
        var i3 = { startRoutine: n2, pthread_ptr: e2, arg: r2, transferList: o2 };
        return D ? (i3.cmd = "spawnThread", postMessage(babelHelpers.extends({}, i3, { type: "cmd" }), o2), 0) : Ct(i3);
      }
      var An = function(t3) {
        return _()[wi() >> 2] = t3, t3;
      };
      function Fn(e2, t3, n2) {
        if (D) return Ea(4, 1, e2, t3, n2);
        Kt.varargs = n2;
        try {
          var r2 = Kt.getStreamFromFD(e2);
          switch (t3) {
            case 0: {
              var o2 = Kt.get();
              if (o2 < 0) return -28;
              var a3;
              return a3 = zt.createStream(r2, o2), a3.fd;
            }
            case 1:
            case 2:
              return 0;
            case 3:
              return r2.flags;
            case 4: {
              var o2 = Kt.get();
              return r2.flags |= o2, 0;
            }
            case 5: {
              var o2 = Kt.get(), i3 = 0;
              return m()[o2 + i3 >> 1] = 2, 0;
            }
            case 6:
            case 7:
              return 0;
            case 16:
            case 8:
              return -28;
            case 9:
              return An(28), -1;
            default:
              return -28;
          }
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function On(e2, t3) {
        if (D) return Ea(5, 1, e2, t3);
        try {
          var n2 = Kt.getStreamFromFD(e2);
          return Kt.doStat(zt.stat, n2.path, t3);
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function Bn(e2, t3, n2) {
        if (D) return Ea(6, 1, e2, t3, n2);
        Kt.varargs = n2;
        try {
          var r2 = Kt.getStreamFromFD(e2);
          switch (t3) {
            case 21509:
              return r2.tty ? 0 : -59;
            case 21505: {
              if (!r2.tty) return -59;
              if (r2.tty.ops.ioctl_tcgets) {
                var o2 = r2.tty.ops.ioctl_tcgets(r2), a3 = Kt.get();
                _()[a3 >> 2] = o2.c_iflag || 0, _()[a3 + 4 >> 2] = o2.c_oflag || 0, _()[a3 + 8 >> 2] = o2.c_cflag || 0, _()[a3 + 12 >> 2] = o2.c_lflag || 0;
                for (var i3 = 0; i3 < 32; i3++) l2()[a3 + i3 + 17 >> 0] = o2.c_cc[i3] || 0;
                return 0;
              }
              return 0;
            }
            case 21510:
            case 21511:
            case 21512:
              return r2.tty ? 0 : -59;
            case 21506:
            case 21507:
            case 21508: {
              if (!r2.tty) return -59;
              if (r2.tty.ops.ioctl_tcsets) {
                for (var a3 = Kt.get(), s2 = _()[a3 >> 2], u2 = _()[a3 + 4 >> 2], c2 = _()[a3 + 8 >> 2], d3 = _()[a3 + 12 >> 2], p2 = [], i3 = 0; i3 < 32; i3++) p2.push(l2()[a3 + i3 + 17 >> 0]);
                return r2.tty.ops.ioctl_tcsets(r2.tty, t3, { c_iflag: s2, c_oflag: u2, c_cflag: c2, c_lflag: d3, c_cc: p2 });
              }
              return 0;
            }
            case 21519: {
              if (!r2.tty) return -59;
              var a3 = Kt.get();
              return _()[a3 >> 2] = 0, 0;
            }
            case 21520:
              return r2.tty ? -28 : -59;
            case 21531: {
              var a3 = Kt.get();
              return zt.ioctl(r2, t3, a3);
            }
            case 21523: {
              if (!r2.tty) return -59;
              if (r2.tty.ops.ioctl_tiocgwinsz) {
                var f2 = r2.tty.ops.ioctl_tiocgwinsz(r2.tty), a3 = Kt.get();
                m()[a3 >> 1] = f2[0], m()[a3 + 2 >> 1] = f2[1];
              }
              return 0;
            }
            case 21524:
              return r2.tty ? 0 : -59;
            case 21515:
              return r2.tty ? 0 : -59;
            default:
              return -28;
          }
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function Wn(e2, t3) {
        if (D) return Ea(7, 1, e2, t3);
        try {
          return e2 = Kt.getStr(e2), Kt.doStat(zt.lstat, e2, t3);
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function qn(e2, t3, n2) {
        if (D) return Ea(8, 1, e2, t3, n2);
        try {
          return t3 = Kt.getStr(t3), t3 = Kt.calculateAt(e2, t3), t3 = bt.normalize(t3), t3[t3.length - 1] === "/" && (t3 = t3.substr(0, t3.length - 1)), zt.mkdir(t3, n2, 0), 0;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function Un(e2, t3, n2, r2) {
        if (D) return Ea(9, 1, e2, t3, n2, r2);
        try {
          t3 = Kt.getStr(t3);
          var o2 = r2 & 256, a3 = r2 & 4096;
          return r2 = r2 & -6401, G(!r2, "unknown flags in __syscall_newfstatat: " + r2), t3 = Kt.calculateAt(e2, t3, a3), Kt.doStat(o2 ? zt.lstat : zt.stat, t3, n2);
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function Vn(e2, t3, n2, r2) {
        if (D) return Ea(10, 1, e2, t3, n2, r2);
        Kt.varargs = r2;
        try {
          t3 = Kt.getStr(t3), t3 = Kt.calculateAt(e2, t3);
          var o2 = r2 ? Kt.get() : 0;
          return zt.open(t3, n2, o2).fd;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function Hn(e2, t3) {
        if (D) return Ea(11, 1, e2, t3);
        try {
          return e2 = Kt.getStr(e2), Kt.doStat(zt.stat, e2, t3);
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function Gn(e2, t3, n2) {
        if (D) return Ea(12, 1, e2, t3, n2);
        try {
          return t3 = Kt.getStr(t3), t3 = Kt.calculateAt(e2, t3), n2 === 0 ? zt.unlink(t3) : n2 === 512 ? zt.rmdir(t3) : ke("Invalid flags passed to unlinkat"), 0;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function zn(e2) {
        if (e2 === null) return "null";
        var t3 = typeof e2;
        return t3 === "object" || t3 === "array" || t3 === "function" ? e2.toString() : "" + e2;
      }
      function jn() {
        for (var e2 = new Array(256), t3 = 0; t3 < 256; ++t3) e2[t3] = String.fromCharCode(t3);
        Kn = e2;
      }
      var Kn = void 0;
      function Qn(e2) {
        for (var t3 = "", n2 = e2; d2()[n2]; ) t3 += Kn[d2()[n2++]];
        return t3;
      }
      var Xn = {}, Yn = {}, Jn = {}, Zn = void 0;
      function er(e2) {
        throw new Zn(e2);
      }
      var tr = void 0;
      function nr(e2) {
        throw new tr(e2);
      }
      function rr(e2, t3, n2) {
        e2.forEach(function(e3) {
          Jn[e3] = t3;
        });
        function r2(t4) {
          var r3 = n2(t4);
          r3.length !== e2.length && nr("Mismatched type converter count");
          for (var o3 = 0; o3 < e2.length; ++o3) ar(e2[o3], r3[o3]);
        }
        var o2 = new Array(t3.length), a3 = [], i3 = 0;
        t3.forEach(function(e3, t4) {
          Object.prototype.hasOwnProperty.call(Yn, e3) ? o2[t4] = Yn[e3] : (a3.push(e3), Object.prototype.hasOwnProperty.call(Xn, e3) || (Xn[e3] = []), Xn[e3].push(function() {
            o2[t4] = Yn[e3], ++i3, i3 === a3.length && r2(o2);
          }));
        }), a3.length === 0 && r2(o2);
      }
      function or(e2, t3, n2) {
        n2 === void 0 && (n2 = {});
        var r2 = t3.name;
        if (e2 || er('type "' + r2 + '" must have a positive integer typeid pointer'), Object.prototype.hasOwnProperty.call(Yn, e2)) {
          if (n2.ignoreDuplicateRegistrations) return;
          er("Cannot register type '" + r2 + "' twice");
        }
        if (Yn[e2] = t3, delete Jn[e2], Object.prototype.hasOwnProperty.call(Xn, e2)) {
          var o2 = Xn[e2];
          delete Xn[e2], o2.forEach(function(e3) {
            return e3();
          });
        }
      }
      function ar(e2, t3, n2) {
        if (n2 === void 0 && (n2 = {}), !("argPackAdvance" in t3)) throw new TypeError("registerType registeredInstance requires argPackAdvance");
        return or(e2, t3, n2);
      }
      function ir(e2, t3, n2) {
        switch (t3) {
          case 0:
            return n2 ? function(t4) {
              return l2()[t4];
            } : function(t4) {
              return d2()[t4];
            };
          case 1:
            return n2 ? function(t4) {
              return m()[t4 >> 1];
            } : function(t4) {
              return p()[t4 >> 1];
            };
          case 2:
            return n2 ? function(t4) {
              return _()[t4 >> 2];
            } : function(t4) {
              return f()[t4 >> 2];
            };
          case 3:
            return n2 ? function(t4) {
              return Z[t4 >> 3];
            } : function(t4) {
              return ee[t4 >> 3];
            };
          default:
            throw new TypeError("Unknown integer type: " + e2);
        }
      }
      function lr(e2, t3, n2, r2, o2) {
        t3 = Qn(t3);
        var a3 = sr(n2), i3 = t3.indexOf("u") != -1;
        i3 && (o2 = (BigInt(1) << BigInt(64)) - BigInt(1)), ar(e2, { name: t3, fromWireType: function(t4) {
          return t4;
        }, toWireType: function(n3, a4) {
          if (typeof a4 != "bigint" && typeof a4 != "number") throw new TypeError('Cannot convert "' + zn(a4) + '" to ' + this.name);
          if (a4 < r2 || a4 > o2) throw new TypeError('Passing a number "' + zn(a4) + '" from JS side to C/C++ side to an argument of type "' + t3 + '", which is outside the valid range [' + r2 + ", " + o2 + "]!");
          return a4;
        }, argPackAdvance: 8, readValueFromPointer: ir(t3, a3, !i3), destructorFunction: null });
      }
      function sr(e2) {
        switch (e2) {
          case 1:
            return 0;
          case 2:
            return 1;
          case 4:
            return 2;
          case 8:
            return 3;
          default:
            throw new TypeError("Unknown type size: " + e2);
        }
      }
      function ur(e2, t3, n2, r2, o2) {
        var a3 = sr(n2);
        t3 = Qn(t3), ar(e2, { name: t3, fromWireType: function(t4) {
          return !!t4;
        }, toWireType: function(t4, n3) {
          return n3 ? r2 : o2;
        }, argPackAdvance: 8, readValueFromPointer: function(r3) {
          var e3;
          if (n2 === 1) e3 = l2();
          else if (n2 === 2) e3 = m();
          else if (n2 === 4) e3 = _();
          else throw new TypeError("Unknown boolean type size: " + t3);
          return this.fromWireType(e3[r3 >> a3]);
        }, destructorFunction: null, jsType: "boolean" });
      }
      function cr(e2) {
        if (!(this instanceof Fr) || !(e2 instanceof Fr)) return false;
        for (var t3 = this.$$.ptrType.registeredClass, n2 = this.$$.ptr, r2 = e2.$$.ptrType.registeredClass, o2 = e2.$$.ptr; t3.baseClass; ) n2 = t3.upcast(n2), t3 = t3.baseClass;
        for (; r2.baseClass; ) o2 = r2.upcast(o2), r2 = r2.baseClass;
        return t3 === r2 && n2 === o2;
      }
      function dr(e2) {
        return { count: e2.count, deleteScheduled: e2.deleteScheduled, preservePointerOnDelete: e2.preservePointerOnDelete, ptr: e2.ptr, ptrType: e2.ptrType, smartPtr: e2.smartPtr, smartPtrType: e2.smartPtrType };
      }
      function mr(e2) {
        function t3(e3) {
          return e3.$$.ptrType.registeredClass.name;
        }
        er(t3(e2) + " instance already deleted");
      }
      var pr = false;
      function _r(e2) {
      }
      function fr(e2) {
        e2.smartPtr ? e2.smartPtrType.rawDestructor(e2.smartPtr) : e2.ptrType.registeredClass.rawDestructor(e2.ptr);
      }
      function gr(e2) {
        e2.count.value -= 1;
        var t3 = e2.count.value === 0;
        t3 && fr(e2);
      }
      function hr(e2, t3, n2) {
        if (t3 === n2) return e2;
        if (n2.baseClass === void 0) return null;
        var r2 = hr(e2, t3, n2.baseClass);
        return r2 === null ? null : n2.downcast(r2);
      }
      var yr = {};
      function Cr() {
        return Object.keys(kr).length;
      }
      function br() {
        var e2 = [];
        for (var t3 in kr) Object.prototype.hasOwnProperty.call(kr, t3) && e2.push(kr[t3]);
        return e2;
      }
      var vr = [];
      function Sr() {
        for (; vr.length; ) {
          var e2 = vr.pop();
          e2.$$.deleteScheduled = false, e2.delete();
        }
      }
      var Rr = void 0;
      function Lr(e2) {
        Rr = e2, vr.length && Rr && Rr(Sr);
      }
      function Er() {
        y.getInheritedInstanceCount = Cr, y.getLiveInheritedInstances = br, y.flushPendingDeletes = Sr, y.setDelayFunction = Lr;
      }
      var kr = {};
      function Ir(e2, t3) {
        for (t3 === void 0 && er("ptr should not be undefined"); e2.baseClass; ) t3 = e2.upcast(t3), e2 = e2.baseClass;
        return t3;
      }
      function Tr(e2, t3) {
        return t3 = Ir(e2, t3), kr[t3];
      }
      function Dr(e2, t3) {
        (!t3.ptrType || !t3.ptr) && nr("makeClassHandle requires ptr and ptrType");
        var n2 = !!t3.smartPtrType, r2 = !!t3.smartPtr;
        return n2 !== r2 && nr("Both smartPtrType and smartPtr must be specified"), t3.count = { value: 1 }, $r(Object.create(e2, { $$: { value: t3 } }));
      }
      function xr(e2) {
        var t3 = this.getPointee(e2);
        if (!t3) return this.destructor(e2), null;
        var n2 = Tr(this.registeredClass, t3);
        if (n2 !== void 0) {
          if (n2.$$.count.value === 0) return n2.$$.ptr = t3, n2.$$.smartPtr = e2, n2.clone();
          var r2 = n2.clone();
          return this.destructor(e2), r2;
        }
        function o2() {
          return this.isSmartPointer ? Dr(this.registeredClass.instancePrototype, { ptrType: this.pointeeType, ptr: t3, smartPtrType: this, smartPtr: e2 }) : Dr(this.registeredClass.instancePrototype, { ptrType: this, ptr: e2 });
        }
        var a3 = this.registeredClass.getActualType(t3), i3 = yr[a3];
        if (!i3) return o2.call(this);
        var l3;
        this.isConst ? l3 = i3.constPointerType : l3 = i3.pointerType;
        var s2 = hr(t3, this.registeredClass, l3.registeredClass);
        return s2 === null ? o2.call(this) : this.isSmartPointer ? Dr(l3.registeredClass.instancePrototype, { ptrType: l3, ptr: s2, smartPtrType: this, smartPtr: e2 }) : Dr(l3.registeredClass.instancePrototype, { ptrType: l3, ptr: s2 });
      }
      var $r = function(t3) {
        return typeof FinalizationRegistry == "undefined" ? ($r = function(t4) {
          return t4;
        }, t3) : (pr = new FinalizationRegistry(function(e2) {
          e2.leakWarning.stack.replace(/^Error: /, ""), gr(e2.$$);
        }), $r = function(t4) {
          var e2 = t4.$$, n2 = !!e2.smartPtr;
          if (n2) {
            var r2 = { $$: e2 }, o2 = e2.ptrType.registeredClass;
            r2.leakWarning = new Error("Embind found a leaked C++ instance " + o2.name + " <" + Jt(e2.ptr) + ">.\nWe'll free it automatically in this case, but this functionality is not reliable across various environments.\nMake sure to invoke .delete() manually once you're done with the instance instead.\nOriginally allocated"), "captureStackTrace" in Error && Error.captureStackTrace(r2.leakWarning, xr), pr.register(t4, r2, t4);
          }
          return t4;
        }, _r = function(t4) {
          return pr.unregister(t4);
        }, $r(t3));
      };
      function Pr() {
        if (this.$$.ptr || mr(this), this.$$.preservePointerOnDelete) return this.$$.count.value += 1, this;
        var e2 = $r(Object.create(Object.getPrototypeOf(this), { $$: { value: dr(this.$$) } }));
        return e2.$$.count.value += 1, e2.$$.deleteScheduled = false, e2;
      }
      function Nr() {
        this.$$.ptr || mr(this), this.$$.deleteScheduled && !this.$$.preservePointerOnDelete && er("Object already scheduled for deletion"), _r(this), gr(this.$$), this.$$.preservePointerOnDelete || (this.$$.smartPtr = void 0, this.$$.ptr = void 0);
      }
      function Mr() {
        return !this.$$.ptr;
      }
      function wr() {
        return this.$$.ptr || mr(this), this.$$.deleteScheduled && !this.$$.preservePointerOnDelete && er("Object already scheduled for deletion"), vr.push(this), vr.length === 1 && Rr && Rr(Sr), this.$$.deleteScheduled = true, this;
      }
      function Ar() {
        Fr.prototype.isAliasOf = cr, Fr.prototype.clone = Pr, Fr.prototype.delete = Nr, Fr.prototype.isDeleted = Mr, Fr.prototype.deleteLater = wr;
      }
      function Fr() {
      }
      var Or = 48, Br = 57;
      function Wr(e2) {
        if (e2 === void 0) return "_unknown";
        e2 = e2.replace(/[^a-zA-Z0-9_]/g, "$");
        var t3 = e2.charCodeAt(0);
        return t3 >= Or && t3 <= Br ? "_" + e2 : e2;
      }
      function qr(e2, t3) {
        var n2;
        return e2 = Wr(e2), (n2 = {}, n2[e2] = function() {
          return t3.apply(this, arguments);
        }, n2)[e2];
      }
      function Ur(e2, t3, n2) {
        if (e2[t3].overloadTable === void 0) {
          var r2 = e2[t3];
          e2[t3] = function() {
            return Object.prototype.hasOwnProperty.call(e2[t3].overloadTable, arguments.length) || er("Function '" + n2 + "' called with an invalid number of arguments (" + arguments.length + ") - expects one of (" + e2[t3].overloadTable + ")!"), e2[t3].overloadTable[arguments.length].apply(this, arguments);
          }, e2[t3].overloadTable = [], e2[t3].overloadTable[r2.argCount] = r2;
        }
      }
      function Vr(e2, t3, n2) {
        Object.prototype.hasOwnProperty.call(y, e2) ? ((n2 === void 0 || y[e2].overloadTable !== void 0 && y[e2].overloadTable[n2] !== void 0) && er("Cannot register public name '" + e2 + "' twice"), Ur(y, e2, e2), Object.prototype.hasOwnProperty.call(y, n2) && er("Cannot register multiple overloads of a function with the same number of arguments (" + n2 + ")!"), y[e2].overloadTable[n2] = t3) : (y[e2] = t3, n2 !== void 0 && (y[e2].numArguments = n2));
      }
      function Hr(e2, t3, n2, r2, o2, a3, i3, l3) {
        this.name = e2, this.constructor = t3, this.instancePrototype = n2, this.rawDestructor = r2, this.baseClass = o2, this.getActualType = a3, this.upcast = i3, this.downcast = l3, this.pureVirtualFunctions = [];
      }
      function Gr(e2, t3, n2) {
        for (; t3 !== n2; ) t3.upcast || er("Expected null or instance of " + n2.name + ", got an instance of " + t3.name), e2 = t3.upcast(e2), t3 = t3.baseClass;
        return e2;
      }
      function zr(e2, t3) {
        if (t3 === null) return this.isReference && er("null is not a valid " + this.name), 0;
        t3.$$ || er('Cannot pass "' + zn(t3) + '" as a ' + this.name), t3.$$.ptr || er("Cannot pass deleted object as a pointer of type " + this.name);
        var n2 = t3.$$.ptrType.registeredClass, r2 = Gr(t3.$$.ptr, n2, this.registeredClass);
        return r2;
      }
      function jr(e2, t3) {
        var n2;
        if (t3 === null) return this.isReference && er("null is not a valid " + this.name), this.isSmartPointer ? (n2 = this.rawConstructor(), e2 !== null && e2.push(this.rawDestructor, n2), n2) : 0;
        t3.$$ || er('Cannot pass "' + zn(t3) + '" as a ' + this.name), t3.$$.ptr || er("Cannot pass deleted object as a pointer of type " + this.name), !this.isConst && t3.$$.ptrType.isConst && er("Cannot convert argument of type " + (t3.$$.smartPtrType ? t3.$$.smartPtrType.name : t3.$$.ptrType.name) + " to parameter type " + this.name);
        var r2 = t3.$$.ptrType.registeredClass;
        if (n2 = Gr(t3.$$.ptr, r2, this.registeredClass), this.isSmartPointer) switch (t3.$$.smartPtr === void 0 && er("Passing raw pointer to smart pointer is illegal"), this.sharingPolicy) {
          case 0:
            t3.$$.smartPtrType === this ? n2 = t3.$$.smartPtr : er("Cannot convert argument of type " + (t3.$$.smartPtrType ? t3.$$.smartPtrType.name : t3.$$.ptrType.name) + " to parameter type " + this.name);
            break;
          case 1:
            n2 = t3.$$.smartPtr;
            break;
          case 2:
            if (t3.$$.smartPtrType === this) n2 = t3.$$.smartPtr;
            else {
              var o2 = t3.clone();
              n2 = this.rawShare(n2, bo.toHandle(function() {
                o2.delete();
              })), e2 !== null && e2.push(this.rawDestructor, n2);
            }
            break;
          default:
            er("Unsupporting sharing policy");
        }
        return n2;
      }
      function Kr(e2, t3) {
        if (t3 === null) return this.isReference && er("null is not a valid " + this.name), 0;
        t3.$$ || er('Cannot pass "' + zn(t3) + '" as a ' + this.name), t3.$$.ptr || er("Cannot pass deleted object as a pointer of type " + this.name), t3.$$.ptrType.isConst && er("Cannot convert argument of type " + t3.$$.ptrType.name + " to parameter type " + this.name);
        var n2 = t3.$$.ptrType.registeredClass, r2 = Gr(t3.$$.ptr, n2, this.registeredClass);
        return r2;
      }
      function Qr(e2) {
        return this.fromWireType(_()[e2 >> 2]);
      }
      function Xr(e2) {
        return this.rawGetPointee && (e2 = this.rawGetPointee(e2)), e2;
      }
      function Yr(e2) {
        this.rawDestructor && this.rawDestructor(e2);
      }
      function Jr(e2) {
        e2 !== null && e2.delete();
      }
      function Zr() {
        eo.prototype.getPointee = Xr, eo.prototype.destructor = Yr, eo.prototype.argPackAdvance = 8, eo.prototype.readValueFromPointer = Qr, eo.prototype.deleteObject = Jr, eo.prototype.fromWireType = xr;
      }
      function eo(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2) {
        this.name = e2, this.registeredClass = t3, this.isReference = n2, this.isConst = r2, this.isSmartPointer = o2, this.pointeeType = a3, this.sharingPolicy = i3, this.rawGetPointee = l3, this.rawConstructor = s2, this.rawShare = u2, this.rawDestructor = c2, !o2 && t3.baseClass === void 0 ? r2 ? (this.toWireType = zr, this.destructorFunction = null) : (this.toWireType = Kr, this.destructorFunction = null) : this.toWireType = jr;
      }
      function to(e2, t3, n2) {
        Object.prototype.hasOwnProperty.call(y, e2) || nr("Replacing nonexistant public symbol"), y[e2].overloadTable !== void 0 && n2 !== void 0 ? y[e2].overloadTable[n2] = t3 : (y[e2] = t3, y[e2].argCount = n2);
      }
      function no(e2, t3) {
        e2 = Qn(e2);
        function n2() {
          return sn(t3);
        }
        var r2 = n2();
        return typeof r2 != "function" && er("unknown function pointer with signature " + e2 + ": " + t3), r2;
      }
      function ro(e2, t3) {
        var n2 = qr(t3, function(e3) {
          this.name = t3, this.message = e3;
          var n3 = new Error(e3).stack;
          n3 !== void 0 && (this.stack = this.toString() + "\n" + n3.replace(/^Error(:[^\n]*)?\n/, ""));
        });
        return n2.prototype = Object.create(e2.prototype), n2.prototype.constructor = n2, n2.prototype.toString = function() {
          return this.message === void 0 ? this.name : this.name + ": " + this.message;
        }, n2;
      }
      var oo = void 0;
      function ao(e2) {
        var t3 = Wi(e2), n2 = Qn(t3);
        return Pi(t3), n2;
      }
      function io(e2, t3) {
        var n2 = [], r2 = {};
        function o2(e3) {
          if (!r2[e3] && !Yn[e3]) {
            if (Jn[e3]) {
              Jn[e3].forEach(o2);
              return;
            }
            n2.push(e3), r2[e3] = true;
          }
        }
        throw t3.forEach(o2), new oo(e2 + ": " + n2.map(ao).join([", "]));
      }
      function lo(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2) {
        c2 = Qn(c2), a3 = no(o2, a3), l3 && (l3 = no(i3, l3)), u2 && (u2 = no(s2, u2)), m2 = no(d3, m2);
        var p2 = Wr(c2);
        Vr(p2, function() {
          io("Cannot construct " + c2 + " due to unbound types", [r2]);
        }), rr([e2, t3, n2], r2 ? [r2] : [], function(t4) {
          t4 = t4[0];
          var n3, o3;
          r2 ? (n3 = t4.registeredClass, o3 = n3.instancePrototype) : o3 = Fr.prototype;
          var i4 = qr(p2, function() {
            if (Object.getPrototypeOf(this) !== s3) throw new Zn("Use 'new' to construct " + c2);
            if (d4.constructor_body === void 0) throw new Zn(c2 + " has no accessible constructor");
            var e3 = d4.constructor_body[arguments.length];
            if (e3 === void 0) throw new Zn("Tried to invoke ctor of " + c2 + " with invalid number of parameters (" + arguments.length + ") - expected (" + Object.keys(d4.constructor_body).toString() + ") parameters instead!");
            return e3.apply(this, arguments);
          }), s3 = Object.create(o3, { constructor: { value: i4 } });
          i4.prototype = s3;
          var d4 = new Hr(c2, i4, s3, m2, n3, a3, l3, u2);
          d4.baseClass && (d4.baseClass.__derivedClasses === void 0 && (d4.baseClass.__derivedClasses = []), d4.baseClass.__derivedClasses.push(d4));
          var _2 = new eo(c2, d4, true, false, false), f2 = new eo(c2 + "*", d4, false, false, false), g2 = new eo(c2 + " const*", d4, false, true, false);
          return yr[e2] = { pointerType: f2, constPointerType: g2 }, to(p2, i4), [_2, f2, g2];
        });
      }
      function so(e2, t3) {
        for (var n2 = [], r2 = 0; r2 < e2; r2++) n2.push(f()[t3 + r2 * 4 >> 2]);
        return n2;
      }
      function uo(e2) {
        for (; e2.length; ) {
          var t3 = e2.pop(), n2 = e2.pop();
          n2(t3);
        }
      }
      function co(e2, t3, n2, r2, o2, a3) {
        var i3 = t3.length;
        i3 < 2 && er("argTypes array size mismatch! Must at least get return value and 'this' types!"), G(!a3, "Async bindings are only supported with JSPI.");
        for (var l3 = t3[1] !== null && n2 !== null, s2 = false, u2 = 1; u2 < t3.length; ++u2) if (t3[u2] !== null && t3[u2].destructorFunction === void 0) {
          s2 = true;
          break;
        }
        var c2 = t3[0].name !== "void", d3 = i3 - 2, m2 = new Array(d3), p2 = [], _2 = [];
        return function() {
          arguments.length !== d3 && er("function " + e2 + " called with " + arguments.length + " arguments, expected " + d3 + " args!"), _2.length = 0;
          var n3;
          p2.length = l3 ? 2 : 1, p2[0] = o2, l3 && (n3 = t3[1].toWireType(_2, this), p2[1] = n3);
          for (var a4 = 0; a4 < d3; ++a4) m2[a4] = t3[a4 + 2].toWireType(_2, arguments[a4]), p2.push(m2[a4]);
          var i4 = r2.apply(null, p2);
          function u3(e3) {
            if (s2) uo(_2);
            else for (var r3 = l3 ? 1 : 2; r3 < t3.length; r3++) {
              var o3 = r3 === 1 ? n3 : m2[r3 - 2];
              t3[r3].destructorFunction !== null && t3[r3].destructorFunction(o3);
            }
            if (c2) return t3[0].fromWireType(e3);
          }
          return u3(i4);
        };
      }
      function mo(e2, t3, n2, r2, o2, a3) {
        G(t3 > 0);
        var i3 = so(t3, n2);
        o2 = no(r2, o2), rr([], [e2], function(e3) {
          e3 = e3[0];
          var n3 = "constructor " + e3.name;
          if (e3.registeredClass.constructor_body === void 0 && (e3.registeredClass.constructor_body = []), e3.registeredClass.constructor_body[t3 - 1] !== void 0) throw new Zn("Cannot register multiple constructors with identical number of parameters (" + (t3 - 1) + ") for class '" + e3.name + "'! Overload resolution is currently only performed using the parameter count, not actual type info!");
          return e3.registeredClass.constructor_body[t3 - 1] = function() {
            io("Cannot construct " + e3.name + " due to unbound types", i3);
          }, rr([], i3, function(r3) {
            return r3.splice(1, 0, null), e3.registeredClass.constructor_body[t3 - 1] = co(n3, r3, null, o2, a3), [];
          }), [];
        });
      }
      function po(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = so(n2, r2);
        t3 = Qn(t3), a3 = no(o2, a3), rr([], [e2], function(e3) {
          e3 = e3[0];
          var r3 = e3.name + "." + t3;
          t3.startsWith("@@") && (t3 = Symbol[t3.substring(2)]), l3 && e3.registeredClass.pureVirtualFunctions.push(t3);
          function o3() {
            io("Cannot call " + r3 + " due to unbound types", u2);
          }
          var c2 = e3.registeredClass.instancePrototype, d3 = c2[t3];
          return d3 === void 0 || d3.overloadTable === void 0 && d3.className !== e3.name && d3.argCount === n2 - 2 ? (o3.argCount = n2 - 2, o3.className = e3.name, c2[t3] = o3) : (Ur(c2, t3, r3), c2[t3].overloadTable[n2 - 2] = o3), rr([], u2, function(o4) {
            var l4 = co(r3, o4, e3, a3, i3, s2);
            return c2[t3].overloadTable === void 0 ? (l4.argCount = n2 - 2, c2[t3] = l4) : c2[t3].overloadTable[n2 - 2] = l4, [];
          }), [];
        });
      }
      function _o() {
        Object.assign(fo.prototype, { get: function(t3) {
          return G(this.allocated[t3] !== void 0, "invalid handle: " + t3), this.allocated[t3];
        }, has: function(t3) {
          return this.allocated[t3] !== void 0;
        }, allocate: function(t3) {
          var e2 = this.freelist.pop() || this.allocated.length;
          return this.allocated[e2] = t3, e2;
        }, free: function(t3) {
          G(this.allocated[t3] !== void 0), this.allocated[t3] = void 0, this.freelist.push(t3);
        } });
      }
      function fo() {
        this.allocated = [void 0], this.freelist = [];
      }
      var go = new fo();
      function ho(e2) {
        e2 >= go.reserved && --go.get(e2).refcount === 0 && go.free(e2);
      }
      function yo() {
        for (var e2 = 0, t3 = go.reserved; t3 < go.allocated.length; ++t3) go.allocated[t3] !== void 0 && ++e2;
        return e2;
      }
      function Co() {
        go.allocated.push({ value: void 0 }, { value: null }, { value: true }, { value: false }), go.reserved = go.allocated.length, y.count_emval_handles = yo;
      }
      var bo = { toValue: function(t3) {
        return t3 || er("Cannot use deleted val. handle = " + t3), go.get(t3).value;
      }, toHandle: function(t3) {
        switch (t3) {
          case void 0:
            return 1;
          case null:
            return 2;
          case true:
            return 3;
          case false:
            return 4;
          default:
            return go.allocate({ refcount: 1, value: t3 });
        }
      } };
      function vo(e2, t3) {
        t3 = Qn(t3), ar(e2, { name: t3, fromWireType: function(t4) {
          var e3 = bo.toValue(t4);
          return ho(t4), e3;
        }, toWireType: function(t4, n2) {
          return bo.toHandle(n2);
        }, argPackAdvance: 8, readValueFromPointer: Qr, destructorFunction: null });
      }
      function So(e2, t3) {
        switch (t3) {
          case 2:
            return function(e3) {
              return this.fromWireType(g()[e3 >> 2]);
            };
          case 3:
            return function(e3) {
              return this.fromWireType(h()[e3 >> 3]);
            };
          default:
            throw new TypeError("Unknown float type: " + e2);
        }
      }
      function Ro(e2, t3, n2) {
        var r2 = sr(n2);
        t3 = Qn(t3), ar(e2, { name: t3, fromWireType: function(t4) {
          return t4;
        }, toWireType: function(t4, n3) {
          if (typeof n3 != "number" && typeof n3 != "boolean") throw new TypeError("Cannot convert " + zn(n3) + " to " + this.name);
          return n3;
        }, argPackAdvance: 8, readValueFromPointer: So(t3, r2), destructorFunction: null, jsType: "number" });
      }
      function Lo(e2, t3, n2, r2, o2, a3, i3) {
        var l3 = so(t3, n2);
        e2 = Qn(e2), o2 = no(r2, o2), Vr(e2, function() {
          io("Cannot call " + e2 + " due to unbound types", l3);
        }, t3 - 1), rr([], l3, function(n3) {
          var r3 = [n3[0], null].concat(n3.slice(1));
          return to(e2, co(e2, r3, null, o2, a3, i3), t3 - 1), y.__WA_INVOKER_FUNCS == null && (y.__WA_INVOKER_FUNCS = /* @__PURE__ */ new Map()), y.__WA_INVOKER_FUNCS.set(e2, { argTypes: n3.slice(1), returnType: n3[0] }), [];
        });
      }
      function Eo(e2, t3, n2, r2, o2) {
        t3 = Qn(t3), o2 === -1 && (o2 = 4294967295);
        var a3 = sr(n2), i3 = function(t4) {
          return t4;
        };
        if (r2 === 0) {
          var l3 = 32 - 8 * n2;
          i3 = function(t4) {
            return t4 << l3 >>> l3;
          };
        }
        var s2 = t3.includes("unsigned"), u2 = function(n3, a4) {
          if (typeof n3 != "number" && typeof n3 != "boolean") throw new TypeError('Cannot convert "' + zn(n3) + '" to ' + a4);
          if (n3 < r2 || n3 > o2) throw new TypeError('Passing a number "' + zn(n3) + '" from JS side to C/C++ side to an argument of type "' + t3 + '", which is outside the valid range [' + r2 + ", " + o2 + "]!");
        }, c2;
        s2 ? c2 = function(t4, n3) {
          return u2(n3, this.name), n3 >>> 0;
        } : c2 = function(t4, n3) {
          return u2(n3, this.name), n3;
        }, ar(e2, { name: t3, fromWireType: i3, toWireType: c2, argPackAdvance: 8, readValueFromPointer: ir(t3, a3, r2 !== 0), destructorFunction: null, jsType: "number" });
      }
      function ko(e2, t3, n2) {
        var r2 = [Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array, BigInt64Array, BigUint64Array], o2 = r2[t3];
        function a3(e3) {
          e3 = e3 >> 2;
          var t4 = f(), n3 = t4[e3], r3 = t4[e3 + 1];
          return new o2(t4.buffer, r3, n3);
        }
        n2 = Qn(n2), ar(e2, { name: n2, fromWireType: a3, argPackAdvance: 8, readValueFromPointer: a3 }, { ignoreDuplicateRegistrations: true });
      }
      var Io = function(t3, n2, r2) {
        return G(typeof r2 == "number", "stringToUTF8(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!"), Tt(t3, d2(), n2, r2);
      };
      function To(e2, t3) {
        t3 = Qn(t3);
        var n2 = t3 === "std::string";
        ar(e2, { name: t3, fromWireType: function(t4) {
          var e3 = f()[t4 >> 2], r2 = t4 + 4, o2;
          if (n2) for (var a3 = r2, i3 = 0; i3 <= e3; ++i3) {
            var l3 = r2 + i3;
            if (i3 == e3 || d2()[l3] == 0) {
              var s2 = l3 - a3, u2 = jt(a3, s2);
              o2 === void 0 ? o2 = u2 : (o2 += "\0", o2 += u2), a3 = l3 + 1;
            }
          }
          else {
            for (var c2 = new Array(e3), i3 = 0; i3 < e3; ++i3) c2[i3] = String.fromCharCode(d2()[r2 + i3]);
            o2 = c2.join("");
          }
          return Pi(t4), o2;
        }, toWireType: function(t4, r2) {
          r2 instanceof ArrayBuffer && (r2 = new Uint8Array(r2));
          var e3, o2 = typeof r2 == "string";
          o2 || r2 instanceof Uint8Array || r2 instanceof Uint8ClampedArray || r2 instanceof Int8Array || er("Cannot pass non-string to std::string"), n2 && o2 ? e3 = It(r2) : e3 = r2.length;
          var a3 = Ni(4 + e3 + 1), i3 = a3 + 4;
          if (f()[a3 >> 2] = e3, n2 && o2) Io(r2, i3, e3 + 1);
          else if (o2) for (var l3 = 0; l3 < e3; ++l3) {
            var s2 = r2.charCodeAt(l3);
            s2 > 255 && (Pi(i3), er("String has UTF-16 code units that do not fit in 8 bits")), d2()[i3 + l3] = s2;
          }
          else for (var l3 = 0; l3 < e3; ++l3) d2()[i3 + l3] = r2[l3];
          return t4 !== null && t4.push(Pi, a3), a3;
        }, argPackAdvance: 8, readValueFromPointer: Qr, destructorFunction: function(t4) {
          Pi(t4);
        }, jsType: "string" });
      }
      var Do = typeof TextDecoder != "undefined" ? new TextDecoder("utf-16le") : void 0, xo = function(t3, n2) {
        G(t3 % 2 == 0, "Pointer passed to UTF16ToString must be aligned to two bytes!");
        for (var e2 = t3, r2 = e2 >> 1, o2 = r2 + n2 / 2; !(r2 >= o2) && p()[r2]; ) ++r2;
        if (e2 = r2 << 1, e2 - t3 > 32 && Do) return Do.decode(d2().slice(t3, e2));
        for (var a3 = "", i3 = 0; !(i3 >= n2 / 2); ++i3) {
          var l3 = m()[t3 + i3 * 2 >> 1];
          if (l3 == 0) break;
          a3 += String.fromCharCode(l3);
        }
        return a3;
      }, $o = function(t3, n2, r2) {
        if (G(n2 % 2 == 0, "Pointer passed to stringToUTF16 must be aligned to two bytes!"), G(typeof r2 == "number", "stringToUTF16(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!"), r2 === void 0 && (r2 = 2147483647), r2 < 2) return 0;
        r2 -= 2;
        for (var e2 = n2, o2 = r2 < t3.length * 2 ? r2 / 2 : t3.length, a3 = 0; a3 < o2; ++a3) {
          var i3 = t3.charCodeAt(a3);
          m()[n2 >> 1] = i3, n2 += 2;
        }
        return m()[n2 >> 1] = 0, n2 - e2;
      }, Po = function(t3) {
        return t3.length * 2;
      }, No = function(t3, n2) {
        G(t3 % 4 == 0, "Pointer passed to UTF32ToString must be aligned to four bytes!");
        for (var e2 = 0, r2 = ""; !(e2 >= n2 / 4); ) {
          var o2 = _()[t3 + e2 * 4 >> 2];
          if (o2 == 0) break;
          if (++e2, o2 >= 65536) {
            var a3 = o2 - 65536;
            r2 += String.fromCharCode(55296 | a3 >> 10, 56320 | a3 & 1023);
          } else r2 += String.fromCharCode(o2);
        }
        return r2;
      }, Mo = function(t3, n2, r2) {
        if (G(n2 % 4 == 0, "Pointer passed to stringToUTF32 must be aligned to four bytes!"), G(typeof r2 == "number", "stringToUTF32(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!"), r2 === void 0 && (r2 = 2147483647), r2 < 4) return 0;
        for (var e2 = n2, o2 = e2 + r2 - 4, a3 = 0; a3 < t3.length; ++a3) {
          var i3 = t3.charCodeAt(a3);
          if (i3 >= 55296 && i3 <= 57343) {
            var l3 = t3.charCodeAt(++a3);
            i3 = 65536 + ((i3 & 1023) << 10) | l3 & 1023;
          }
          if (_()[n2 >> 2] = i3, n2 += 4, n2 + 4 > o2) break;
        }
        return _()[n2 >> 2] = 0, n2 - e2;
      }, wo = function(t3) {
        for (var e2 = 0, n2 = 0; n2 < t3.length; ++n2) {
          var r2 = t3.charCodeAt(n2);
          r2 >= 55296 && r2 <= 57343 && ++n2, e2 += 4;
        }
        return e2;
      }, Ao = function(t3, n2, r2) {
        r2 = Qn(r2);
        var e2, o2, a3, i3, l3;
        n2 === 2 ? (e2 = xo, o2 = $o, i3 = Po, a3 = function() {
          return p();
        }, l3 = 1) : n2 === 4 && (e2 = No, o2 = Mo, i3 = wo, a3 = function() {
          return f();
        }, l3 = 2), ar(t3, { name: r2, fromWireType: function(r3) {
          for (var t4 = f()[r3 >> 2], o3 = a3(), i4, s2 = r3 + 4, u2 = 0; u2 <= t4; ++u2) {
            var c2 = r3 + 4 + u2 * n2;
            if (u2 == t4 || o3[c2 >> l3] == 0) {
              var d3 = c2 - s2, m2 = e2(s2, d3);
              i4 === void 0 ? i4 = m2 : (i4 += "\0", i4 += m2), s2 = c2 + n2;
            }
          }
          return Pi(r3), i4;
        }, toWireType: function(t4, a4) {
          typeof a4 != "string" && er("Cannot pass non-string to C++ string type " + r2);
          var e3 = i3(a4), s2 = Ni(4 + e3 + n2);
          return f()[s2 >> 2] = e3 >> l3, o2(a4, s2 + 4, e3 + n2), t4 !== null && t4.push(Pi, s2), s2;
        }, argPackAdvance: 8, readValueFromPointer: Qr, destructorFunction: function(t4) {
          Pi(t4);
        } });
      };
      function Fo(e2, t3) {
        t3 = Qn(t3), ar(e2, { isVoid: true, name: t3, argPackAdvance: 0, fromWireType: function() {
        }, toWireType: function(t4, n2) {
        }, jsType: "void" });
      }
      var Oo = true, Bo = function() {
        return Oo;
      }, Wo = function() {
        if (!me()) try {
          D ? Yi(H) : Yt(H);
        } catch (e2) {
          Zt(e2);
        }
      }, qo = function(t3) {
        if (V) {
          F("user callback triggered after runtime exited or application aborted.  Ignoring.");
          return;
        }
        try {
          t3(), Wo();
        } catch (e2) {
          Zt(e2);
        }
      };
      function Uo(e2) {
        if (typeof Atomics.waitAsync == "function") {
          var t3 = Atomics.waitAsync(_(), e2 >> 2, e2);
          G(t3.async), t3.value.then(Vo);
          var n2 = e2 + 128;
          Atomics.store(_(), n2 >> 2, 1);
        }
      }
      y.__emscripten_thread_mailbox_await = Uo;
      var Vo = function() {
        var e2 = Mi();
        e2 && (Uo(e2), qo(function() {
          return Ji();
        }));
      };
      y.checkMailbox = Vo;
      var Ho = function(t3, n2, r2) {
        if (t3 == n2) setTimeout(function() {
          return Vo();
        });
        else if (D) postMessage({ targetThread: t3, cmd: "checkMailbox", type: "cmd" });
        else {
          var e2 = en.pthreads[t3];
          if (!e2) {
            F("Cannot send message to thread with ID " + t3 + ", unknown thread ID!");
            return;
          }
          e2.postMessage({ cmd: "checkMailbox", type: "cmd" });
        }
      };
      function Go(e2, t3, n2) {
        return F("emscripten_set_offscreencanvas_size: Build with -sOFFSCREENCANVAS_SUPPORT=1 to enable transferring canvases to pthreads."), -1;
      }
      function zo(e2) {
      }
      var jo = function() {
        throw new Pe();
      };
      function Ko(e2) {
        e2 > 4 && (go.get(e2).refcount += 1);
      }
      function Qo(e2, t3) {
        var n2 = Yn[e2];
        return n2 === void 0 && er(t3 + " has unknown type " + ao(e2)), n2;
      }
      function Xo(e2, t3) {
        e2 = Qo(e2, "_emval_take_value");
        var n2 = e2.readValueFromPointer(t3);
        return bo.toHandle(n2);
      }
      var Yo = function(t3) {
        return t3 % 4 === 0 && (t3 % 100 !== 0 || t3 % 400 === 0);
      }, Jo = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], Zo = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], ea = function(t3) {
        var e2 = Yo(t3.getFullYear()), n2 = e2 ? Jo : Zo, r2 = n2[t3.getMonth()] + t3.getDate() - 1;
        return r2;
      }, ta = 9007199254740992, na = -9007199254740992;
      function ra(e2) {
        return e2 < na || e2 > ta ? NaN : Number(e2);
      }
      function oa(e2, t3) {
        e2 = ra(e2), t3 = ra(t3);
        var n2 = new Date(e2 * 1e3);
        _()[t3 >> 2] = n2.getSeconds(), _()[t3 + 4 >> 2] = n2.getMinutes(), _()[t3 + 8 >> 2] = n2.getHours(), _()[t3 + 12 >> 2] = n2.getDate(), _()[t3 + 16 >> 2] = n2.getMonth(), _()[t3 + 20 >> 2] = n2.getFullYear() - 1900, _()[t3 + 24 >> 2] = n2.getDay();
        var r2 = ea(n2) | 0;
        _()[t3 + 28 >> 2] = r2, _()[t3 + 36 >> 2] = -(n2.getTimezoneOffset() * 60);
        var o2 = new Date(n2.getFullYear(), 0, 1), a3 = new Date(n2.getFullYear(), 6, 1).getTimezoneOffset(), i3 = o2.getTimezoneOffset(), l3 = (a3 != i3 && n2.getTimezoneOffset() == Math.min(i3, a3)) | 0;
        _()[t3 + 32 >> 2] = l3;
      }
      function aa(e2, t3, n2, r2, o2, a3, i3) {
        if (D) return Ea(13, 1, e2, t3, n2, r2, o2, a3, i3);
        e2 = ra(e2), o2 = ra(o2), a3 = ra(a3), i3 = ra(i3);
        try {
          if (isNaN(o2)) return 61;
          var l3 = Kt.getStreamFromFD(r2), s2 = zt.mmap(l3, e2, o2, t3, n2), u2 = s2.ptr;
          return _()[a3 >> 2] = s2.allocated, f()[i3 >> 2] = u2, 0;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      function ia(e2, t3, n2, r2, o2, a3) {
        if (D) return Ea(14, 1, e2, t3, n2, r2, o2, a3);
        e2 = ra(e2), t3 = ra(t3), a3 = ra(a3);
        try {
          if (isNaN(a3)) return 61;
          var i3 = Kt.getStreamFromFD(o2);
          n2 & 2 && Kt.doMsync(e2, i3, t3, r2, a3), zt.munmap(i3);
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return -e3.errno;
        }
      }
      var la = function(t3) {
        var e2 = It(t3) + 1, n2 = Ni(e2);
        return n2 && Io(t3, n2, e2), n2;
      }, sa = function(t3, n2, r2) {
        var e2 = (/* @__PURE__ */ new Date()).getFullYear(), o2 = new Date(e2, 0, 1), a3 = new Date(e2, 6, 1), i3 = o2.getTimezoneOffset(), l3 = a3.getTimezoneOffset(), s2 = Math.max(i3, l3);
        f()[t3 >> 2] = s2 * 60, _()[n2 >> 2] = +(i3 != l3);
        function u2(e3) {
          var t4 = e3.toTimeString().match(/\(([A-Za-z ]+)\)$/);
          return t4 ? t4[1] : "GMT";
        }
        var c2 = u2(o2), d3 = u2(a3), m2 = la(c2), p2 = la(d3);
        l3 < i3 ? (f()[r2 >> 2] = m2, f()[r2 + 4 >> 2] = p2) : (f()[r2 >> 2] = p2, f()[r2 + 4 >> 2] = m2);
      }, ua = function() {
        ke("native code called abort()");
      }, ca = function() {
        de += 1;
      }, da = function() {
        G(de > 0), de -= 1;
      }, ma = function(t3, n2) {
        return ca(), setTimeout(function() {
          da(), qo(t3);
        }, n2);
      };
      function pa(e2, t3) {
        if (ga.mainLoop.timingMode = e2, ga.mainLoop.timingValue = t3, !ga.mainLoop.func) return F("emscripten_set_main_loop_timing: Cannot set timing mode for main loop since a main loop does not exist! Call emscripten_set_main_loop first to set one up."), 1;
        if (ga.mainLoop.running || (ca(), ga.mainLoop.running = true), e2 == 0) ga.mainLoop.scheduler = function() {
          var e3 = Math.max(0, ga.mainLoop.tickStartTime + t3 - _a()) | 0;
          setTimeout(ga.mainLoop.runner, e3);
        }, ga.mainLoop.method = "timeout";
        else if (e2 == 1) ga.mainLoop.scheduler = function() {
          ga.requestAnimationFrame(ga.mainLoop.runner);
        }, ga.mainLoop.method = "rAF";
        else if (e2 == 2) {
          if (typeof setImmediate == "undefined") {
            var n2 = [], r2 = "setimmediate", o2 = function(t4) {
              (t4.data === r2 || t4.data.target === r2) && (t4.stopPropagation(), n2.shift()());
            };
            addEventListener("message", o2, true), setImmediate = function(t4) {
              n2.push(t4), k ? (y.setImmediates === void 0 && (y.setImmediates = []), y.setImmediates.push(t4), postMessage({ target: r2, type: "cmd" })) : postMessage(babelHelpers.extends({}, r2, { type: "cmd" }), "*");
            };
          }
          ga.mainLoop.scheduler = function() {
            setImmediate(ga.mainLoop.runner);
          }, ga.mainLoop.method = "immediate";
        }
        return 0;
      }
      var _a;
      _a = function() {
        return performance.timeOrigin + performance.now();
      };
      function fa(e2, t3, n2, r2, o2) {
        G(!ga.mainLoop.func, "emscripten_set_main_loop: there can only be one main loop function at once: call emscripten_cancel_main_loop to cancel the previous one before setting a new one with different parameters."), ga.mainLoop.func = e2, ga.mainLoop.arg = r2;
        var a3 = ga.mainLoop.currentlyRunningMainloop;
        function i3() {
          return a3 < ga.mainLoop.currentlyRunningMainloop ? (da(), false) : true;
        }
        if (ga.mainLoop.running = false, ga.mainLoop.runner = function() {
          if (!V) {
            if (ga.mainLoop.queue.length > 0) {
              var t4 = Date.now(), n3 = ga.mainLoop.queue.shift();
              if (n3.func(n3.arg), ga.mainLoop.remainingBlockers) {
                var r3 = ga.mainLoop.remainingBlockers, o3 = r3 % 1 == 0 ? r3 - 1 : Math.floor(r3);
                n3.counted ? ga.mainLoop.remainingBlockers = o3 : (o3 = o3 + 0.5, ga.mainLoop.remainingBlockers = (8 * r3 + o3) / 9);
              }
              if (A('main loop blocker "' + n3.name + '" took ' + (Date.now() - t4) + " ms"), ga.mainLoop.updateStatus(), !i3()) return;
              setTimeout(ga.mainLoop.runner, 0);
              return;
            }
            if (i3()) {
              if (ga.mainLoop.currentFrameNumber = ga.mainLoop.currentFrameNumber + 1 | 0, ga.mainLoop.timingMode == 1 && ga.mainLoop.timingValue > 1 && ga.mainLoop.currentFrameNumber % ga.mainLoop.timingValue != 0) {
                ga.mainLoop.scheduler();
                return;
              } else ga.mainLoop.timingMode == 0 && (ga.mainLoop.tickStartTime = _a());
              ga.mainLoop.method === "timeout" && y.ctx && (dn("Looks like you are rendering without using requestAnimationFrame for the main loop. You should use 0 for the frame rate in emscripten_set_main_loop in order to use requestAnimationFrame, as that can greatly improve your frame rates!"), ga.mainLoop.method = ""), ga.mainLoop.runIter(e2), ie(), i3() && (typeof SDL == "object" && SDL.audio && SDL.audio.queueNewAudioData && SDL.audio.queueNewAudioData(), ga.mainLoop.scheduler());
            }
          }
        }, o2 || (t3 && t3 > 0 ? pa(0, 1e3 / t3) : pa(1, 1), ga.mainLoop.scheduler()), n2) throw "unwind";
      }
      var ga = { mainLoop: { running: false, scheduler: null, method: "", currentlyRunningMainloop: 0, func: null, arg: 0, timingMode: 0, timingValue: 0, currentFrameNumber: 0, queue: [], pause: function() {
        ga.mainLoop.scheduler = null, ga.mainLoop.currentlyRunningMainloop++;
      }, resume: function() {
        ga.mainLoop.currentlyRunningMainloop++;
        var e2 = ga.mainLoop.timingMode, t3 = ga.mainLoop.timingValue, n2 = ga.mainLoop.func;
        ga.mainLoop.func = null, fa(n2, 0, false, ga.mainLoop.arg, true), pa(e2, t3), ga.mainLoop.scheduler();
      }, updateStatus: function() {
        if (y.setStatus) {
          var e2 = y.statusMessage || "Please wait...", t3 = ga.mainLoop.remainingBlockers, n2 = ga.mainLoop.expectedBlockers;
          t3 ? t3 < n2 ? y.setStatus(e2 + " (" + (n2 - t3) + "/" + n2 + ")") : y.setStatus(e2) : y.setStatus("");
        }
      }, runIter: function(t3) {
        if (!V) {
          if (y.preMainLoop) {
            var e2 = y.preMainLoop();
            if (e2 === false) return;
          }
          qo(t3), y.postMainLoop && y.postMainLoop();
        }
      } }, isFullscreen: false, pointerLock: false, moduleContextCreatedCallbacks: [], workers: [], init: function() {
        if (ga.initted) return;
        ga.initted = true;
        var e2 = {};
        e2.canHandle = function(t4) {
          return !y.noImageDecoding && /\.(jpg|jpeg|png|bmp)$/i.test(t4);
        }, e2.handle = function(t4, n3, r3, o2) {
          var e3 = new Blob([t4], { type: ga.getMimetype(n3) });
          e3.size !== t4.length && (e3 = new Blob([new Uint8Array(t4).buffer], { type: ga.getMimetype(n3) }));
          var a3 = URL.createObjectURL(e3);
          G(typeof a3 == "string", "createObjectURL must return a url as a string");
          var i3 = new Image();
          i3.onload = function() {
            G(i3.complete, "Image " + n3 + " could not be decoded");
            var e4 = document.createElement("canvas");
            e4.width = i3.width, e4.height = i3.height;
            var o3 = e4.getContext("2d");
            o3.drawImage(i3, 0, 0), Li[n3] = e4, URL.revokeObjectURL(a3), r3 && r3(t4);
          }, i3.onerror = function(e4) {
            A("Image " + a3 + " could not be decoded"), o2 && o2();
          }, i3.src = a3;
        }, At.push(e2);
        var t3 = {};
        t3.canHandle = function(t4) {
          return !y.noAudioDecoding && t4.substr(-4) in { ".ogg": 1, ".wav": 1, ".mp3": 1 };
        }, t3.handle = function(t4, n3, r3, o2) {
          var e3 = false;
          function a3(o3) {
            e3 || (e3 = true, Ei[n3] = o3, r3 && r3(t4));
          }
          var i3 = new Blob([t4], { type: ga.getMimetype(n3) }), l3 = URL.createObjectURL(i3);
          G(typeof l3 == "string", "createObjectURL must return a url as a string");
          var s2 = new Audio();
          s2.addEventListener("canplaythrough", function() {
            return a3(s2);
          }, false), s2.onerror = function(o3) {
            if (e3) return;
            F("warning: browser could not fully decode audio " + n3 + ", trying slower base64 approach");
            function r4(e4) {
              for (var t5 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/", n4 = "=", r5 = "", o4 = 0, a4 = 0, i4 = 0; i4 < e4.length; i4++) for (o4 = o4 << 8 | e4[i4], a4 += 8; a4 >= 6; ) {
                var l4 = o4 >> a4 - 6 & 63;
                a4 -= 6, r5 += t5[l4];
              }
              return a4 == 2 ? (r5 += t5[(o4 & 3) << 4], r5 += n4 + n4) : a4 == 4 && (r5 += t5[(o4 & 15) << 2], r5 += n4), r5;
            }
            s2.src = "data:audio/x-" + n3.substr(-3) + ";base64," + r4(t4), a3(s2);
          }, s2.src = l3, ma(function() {
            a3(s2);
          }, 1e4);
        }, At.push(t3);
        function n2() {
          ga.pointerLock = document.pointerLockElement === y.canvas || document.mozPointerLockElement === y.canvas || document.webkitPointerLockElement === y.canvas || document.msPointerLockElement === y.canvas;
        }
        var r2 = y.canvas;
        r2 && (r2.requestPointerLock = r2.requestPointerLock || r2.mozRequestPointerLock || r2.webkitRequestPointerLock || r2.msRequestPointerLock || function() {
        }, r2.exitPointerLock = document.exitPointerLock || document.mozExitPointerLock || document.webkitExitPointerLock || document.msExitPointerLock || function() {
        }, r2.exitPointerLock = r2.exitPointerLock.bind(document), document.addEventListener("pointerlockchange", n2, false), document.addEventListener("mozpointerlockchange", n2, false), document.addEventListener("webkitpointerlockchange", n2, false), document.addEventListener("mspointerlockchange", n2, false), y.elementPointerLock && r2.addEventListener("click", function(e3) {
          !ga.pointerLock && y.canvas.requestPointerLock && (y.canvas.requestPointerLock(), e3.preventDefault());
        }, false));
      }, createContext: function(t3, n2, r2, o2) {
        if (n2 && y.ctx && t3 == y.canvas) return y.ctx;
        var e2, a3;
        if (n2) {
          var i3 = { antialias: false, alpha: false, majorVersion: 1 };
          if (o2) for (var l3 in o2) i3[l3] = o2[l3];
          typeof GL != "undefined" && (a3 = GL.createContext(t3, i3), a3 && (e2 = GL.getContext(a3).GLctx));
        } else e2 = t3.getContext("2d");
        return e2 ? (r2 && (n2 || G(typeof GLctx == "undefined", "cannot set in module if GLctx is used, but we are a non-GL context that would replace it"), y.ctx = e2, n2 && GL.makeContextCurrent(a3), y.useWebGL = n2, ga.moduleContextCreatedCallbacks.forEach(function(e3) {
          return e3();
        }), ga.init()), e2) : null;
      }, destroyContext: function(t3, n2, r2) {
      }, fullscreenHandlersInstalled: false, lockPointer: void 0, resizeCanvas: void 0, requestFullscreen: function(t3, n2) {
        ga.lockPointer = t3, ga.resizeCanvas = n2, typeof ga.lockPointer == "undefined" && (ga.lockPointer = true), typeof ga.resizeCanvas == "undefined" && (ga.resizeCanvas = false);
        var e2 = y.canvas;
        function r2() {
          ga.isFullscreen = false;
          var t4 = e2.parentNode;
          (document.fullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || document.webkitFullscreenElement || document.webkitCurrentFullScreenElement) === t4 ? (e2.exitFullscreen = ga.exitFullscreen, ga.lockPointer && e2.requestPointerLock(), ga.isFullscreen = true, ga.resizeCanvas ? ga.setFullscreenCanvasSize() : ga.updateCanvasDimensions(e2)) : (t4.parentNode.insertBefore(e2, t4), t4.parentNode.removeChild(t4), ga.resizeCanvas ? ga.setWindowedCanvasSize() : ga.updateCanvasDimensions(e2)), y.onFullScreen && y.onFullScreen(ga.isFullscreen), y.onFullscreen && y.onFullscreen(ga.isFullscreen);
        }
        ga.fullscreenHandlersInstalled || (ga.fullscreenHandlersInstalled = true, document.addEventListener("fullscreenchange", r2, false), document.addEventListener("mozfullscreenchange", r2, false), document.addEventListener("webkitfullscreenchange", r2, false), document.addEventListener("MSFullscreenChange", r2, false));
        var o2 = document.createElement("div");
        e2.parentNode.insertBefore(o2, e2), o2.appendChild(e2), o2.requestFullscreen = o2.requestFullscreen || o2.mozRequestFullScreen || o2.msRequestFullscreen || (o2.webkitRequestFullscreen ? function() {
          return o2.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
        } : null) || (o2.webkitRequestFullScreen ? function() {
          return o2.webkitRequestFullScreen(Element.ALLOW_KEYBOARD_INPUT);
        } : null), o2.requestFullscreen();
      }, requestFullScreen: function() {
        ke("Module.requestFullScreen has been replaced by Module.requestFullscreen (without a capital S)");
      }, exitFullscreen: function() {
        if (!ga.isFullscreen) return false;
        var e2 = document.exitFullscreen || document.cancelFullScreen || document.mozCancelFullScreen || document.msExitFullscreen || document.webkitCancelFullScreen || function() {
        };
        return e2.apply(document, []), true;
      }, nextRAF: 0, fakeRequestAnimationFrame: function(t3) {
        var e2 = Date.now();
        if (ga.nextRAF === 0) ga.nextRAF = e2 + 1e3 / 60;
        else for (; e2 + 2 >= ga.nextRAF; ) ga.nextRAF += 1e3 / 60;
        var n2 = Math.max(ga.nextRAF - e2, 0);
        setTimeout(t3, n2);
      }, requestAnimationFrame: (function(e2) {
        function t3(t4) {
          return e2.apply(this, arguments);
        }
        return t3.toString = function() {
          return e2.toString();
        }, t3;
      })(function(e2) {
        if (typeof requestAnimationFrame == "function") {
          requestAnimationFrame(e2);
          return;
        }
        var t3 = ga.fakeRequestAnimationFrame;
        t3(e2);
      }), safeSetTimeout: function(t3, n2) {
        return ma(t3, n2);
      }, safeRequestAnimationFrame: function(t3) {
        return ca(), ga.requestAnimationFrame(function() {
          da(), qo(t3);
        });
      }, getMimetype: function(t3) {
        return { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", bmp: "image/bmp", ogg: "audio/ogg", wav: "audio/wav", mp3: "audio/mpeg" }[t3.substr(t3.lastIndexOf(".") + 1)];
      }, getUserMedia: function(t3) {
        window.getUserMedia || (window.getUserMedia = navigator.getUserMedia || navigator.mozGetUserMedia), window.getUserMedia(t3);
      }, getMovementX: function(t3) {
        return t3.movementX || t3.mozMovementX || t3.webkitMovementX || 0;
      }, getMovementY: function(t3) {
        return t3.movementY || t3.mozMovementY || t3.webkitMovementY || 0;
      }, getMouseWheelDelta: function(t3) {
        var e2 = 0;
        switch (t3.type) {
          case "DOMMouseScroll":
            e2 = t3.detail / 3;
            break;
          case "mousewheel":
            e2 = t3.wheelDelta / 120;
            break;
          case "wheel":
            switch (e2 = t3.deltaY, t3.deltaMode) {
              case 0:
                e2 /= 100;
                break;
              case 1:
                e2 /= 3;
                break;
              case 2:
                e2 *= 80;
                break;
              default:
                throw "unrecognized mouse wheel delta mode: " + t3.deltaMode;
            }
            break;
          default:
            throw "unrecognized mouse wheel event: " + t3.type;
        }
        return e2;
      }, mouseX: 0, mouseY: 0, mouseMovementX: 0, mouseMovementY: 0, touches: {}, lastTouches: {}, calculateMouseEvent: function(t3) {
        if (ga.pointerLock) t3.type != "mousemove" && "mozMovementX" in t3 ? ga.mouseMovementX = ga.mouseMovementY = 0 : (ga.mouseMovementX = ga.getMovementX(t3), ga.mouseMovementY = ga.getMovementY(t3)), typeof SDL != "undefined" ? (ga.mouseX = SDL.mouseX + ga.mouseMovementX, ga.mouseY = SDL.mouseY + ga.mouseMovementY) : (ga.mouseX += ga.mouseMovementX, ga.mouseY += ga.mouseMovementY);
        else {
          var e2 = y.canvas.getBoundingClientRect(), n2 = y.canvas.width, r2 = y.canvas.height, o2 = typeof window.scrollX != "undefined" ? window.scrollX : window.pageXOffset, a3 = typeof window.scrollY != "undefined" ? window.scrollY : window.pageYOffset;
          if (G(typeof o2 != "undefined" && typeof a3 != "undefined", "Unable to retrieve scroll position, mouse positions likely broken."), t3.type === "touchstart" || t3.type === "touchend" || t3.type === "touchmove") {
            var i3 = t3.touch;
            if (i3 === void 0) return;
            var l3 = i3.pageX - (o2 + e2.left), s2 = i3.pageY - (a3 + e2.top);
            l3 = l3 * (n2 / e2.width), s2 = s2 * (r2 / e2.height);
            var u2 = { x: l3, y: s2 };
            if (t3.type === "touchstart") ga.lastTouches[i3.identifier] = u2, ga.touches[i3.identifier] = u2;
            else if (t3.type === "touchend" || t3.type === "touchmove") {
              var c2 = ga.touches[i3.identifier];
              c2 || (c2 = u2), ga.lastTouches[i3.identifier] = c2, ga.touches[i3.identifier] = u2;
            }
            return;
          }
          var d3 = t3.pageX - (o2 + e2.left), m2 = t3.pageY - (a3 + e2.top);
          d3 = d3 * (n2 / e2.width), m2 = m2 * (r2 / e2.height), ga.mouseMovementX = d3 - ga.mouseX, ga.mouseMovementY = m2 - ga.mouseY, ga.mouseX = d3, ga.mouseY = m2;
        }
      }, resizeListeners: [], updateResizeListeners: function() {
        var e2 = y.canvas;
        ga.resizeListeners.forEach(function(t3) {
          return t3(e2.width, e2.height);
        });
      }, setCanvasSize: function(t3, n2, r2) {
        var e2 = y.canvas;
        ga.updateCanvasDimensions(e2, t3, n2), r2 || ga.updateResizeListeners();
      }, windowedWidth: 0, windowedHeight: 0, setFullscreenCanvasSize: function() {
        if (typeof SDL != "undefined") {
          var e2 = f()[SDL.screen >> 2];
          e2 = e2 | 8388608, _()[SDL.screen >> 2] = e2;
        }
        ga.updateCanvasDimensions(y.canvas), ga.updateResizeListeners();
      }, setWindowedCanvasSize: function() {
        if (typeof SDL != "undefined") {
          var e2 = f()[SDL.screen >> 2];
          e2 = e2 & -8388609, _()[SDL.screen >> 2] = e2;
        }
        ga.updateCanvasDimensions(y.canvas), ga.updateResizeListeners();
      }, updateCanvasDimensions: function(t3, n2, r2) {
        n2 && r2 ? (t3.widthNative = n2, t3.heightNative = r2) : (n2 = t3.widthNative, r2 = t3.heightNative);
        var e2 = n2, o2 = r2;
        if (y.forcedAspectRatio && y.forcedAspectRatio > 0 && (e2 / o2 < y.forcedAspectRatio ? e2 = Math.round(o2 * y.forcedAspectRatio) : o2 = Math.round(e2 / y.forcedAspectRatio)), (document.fullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || document.webkitFullscreenElement || document.webkitCurrentFullScreenElement) === t3.parentNode && typeof screen != "undefined") {
          var a3 = Math.min(screen.width / e2, screen.height / o2);
          e2 = Math.round(e2 * a3), o2 = Math.round(o2 * a3);
        }
        ga.resizeCanvas ? (t3.width != e2 && (t3.width = e2), t3.height != o2 && (t3.height = o2), typeof t3.style != "undefined" && (t3.style.removeProperty("width"), t3.style.removeProperty("height"))) : (t3.width != n2 && (t3.width = n2), t3.height != r2 && (t3.height = r2), typeof t3.style != "undefined" && (e2 != n2 || o2 != r2 ? (t3.style.setProperty("width", e2 + "px", "important"), t3.style.setProperty("height", o2 + "px", "important")) : (t3.style.removeProperty("width"), t3.style.removeProperty("height"))));
      } };
      function ha(e2, t3, n2) {
        function r2() {
          sn(e2)(t3);
        }
        n2 >= 0 ? ma(r2, n2) : ga.safeRequestAnimationFrame(r2);
      }
      function ya() {
        k || dn("Blocking on the main thread is very dangerous, see https://emscripten.org/docs/porting/pthreads.html#blocking-on-the-main-browser-thread");
      }
      var Ca = function(t3) {
        G(typeof t3 == "number"), jt(t3);
      };
      function ba() {
        return Date.now();
      }
      var va = function() {
        throw ca(), "unwind";
      }, Sa = function() {
        return 2147483648;
      }, Ra = function() {
        return Sa();
      };
      function La() {
        return navigator.hardwareConcurrency;
      }
      function Ea(e2, t3) {
        var n2 = arguments.length - 2, r2 = arguments, o2 = 19;
        if (n2 > o2) throw "proxyToMainThread: Too many arguments " + n2 + " to proxied function idx=" + e2 + ", maximum supported is " + o2;
        return on(function() {
          for (var o3 = n2 * 2, a3 = il(o3 * 8), i3 = a3 >> 3, l3 = 0; l3 < n2; l3++) {
            var s2 = r2[2 + l3];
            typeof s2 == "bigint" ? (Z[i3 + 2 * l3] = BigInt(1), Z[i3 + 2 * l3 + 1] = s2) : (Z[i3 + 2 * l3] = BigInt(0), h()[i3 + 2 * l3 + 1] = s2);
          }
          return zi(e2, o3, a3, t3);
        });
      }
      var ka = [];
      function Ia(e2, t3, n2, r2) {
        en.currentProxiedOperationCallerThread = t3, n2 /= 2, ka.length = n2;
        for (var o2 = r2 >> 3, a3 = 0; a3 < n2; a3++) Z[o2 + 2 * a3] ? ka[a3] = Z[o2 + 2 * a3 + 1] : ka[a3] = h()[o2 + 2 * a3 + 1];
        var i3 = ki[e2];
        return G(i3.length == n2, "Call args mismatch in emscripten_receive_on_main_thread_js"), i3.apply(null, ka);
      }
      var Ta = function(t3) {
        var e2 = W.buffer, n2 = t3 - e2.byteLength + 65535 >>> 16;
        try {
          return W.grow(n2), ne(), 1;
        } catch (n3) {
          F("growMemory: Attempted to grow heap from " + e2.byteLength + " bytes to " + t3 + " bytes, but got error: " + n3);
        }
      }, Da = function(t3) {
        var e2 = d2().length;
        if (t3 >>>= 0, t3 <= e2) return false;
        var n2 = Sa();
        if (t3 > n2) return F("Cannot enlarge memory, asked to go up to " + t3 + " bytes, but the limit is " + n2 + " bytes!"), false;
        for (var r2 = function(t4, n3) {
          return t4 + (n3 - t4 % n3) % n3;
        }, o2 = 1; o2 <= 4; o2 *= 2) {
          var a3 = e2 * (1 + 0.2 / o2);
          a3 = Math.min(a3, t3 + 100663296);
          var i3 = Math.min(n2, r2(Math.max(t3, a3), 65536)), l3 = Ta(i3);
          if (l3) return true;
        }
        return F("Failed to grow the heap from " + e2 + " bytes to " + i3 + " bytes, not enough memory!"), false;
      }, xa = da, $a = ca, Pa = {}, Na = function() {
        return R || "./this.program";
      }, Ma = function() {
        if (!Ma.strings) {
          var e2 = (typeof navigator == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8", t3 = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: e2, _: Na() };
          for (var n2 in Pa) Pa[n2] === void 0 ? delete t3[n2] : t3[n2] = Pa[n2];
          var r2 = [];
          for (var n2 in t3) r2.push(n2 + "=" + t3[n2]);
          Ma.strings = r2;
        }
        return Ma.strings;
      }, wa = function(t3, n2) {
        for (var e2 = 0; e2 < t3.length; ++e2) G(t3.charCodeAt(e2) === (t3.charCodeAt(e2) & 255)), l2()[n2++ >> 0] = t3.charCodeAt(e2);
        l2()[n2 >> 0] = 0;
      };
      function Aa(e2, t3) {
        if (D) return Ea(15, 1, e2, t3);
        var n2 = 0;
        return Ma().forEach(function(r2, o2) {
          var a3 = t3 + n2;
          f()[e2 + o2 * 4 >> 2] = a3, wa(r2, a3), n2 += r2.length + 1;
        }), 0;
      }
      function Fa(e2, t3) {
        if (D) return Ea(16, 1, e2, t3);
        var n2 = Ma();
        f()[e2 >> 2] = n2.length;
        var r2 = 0;
        return n2.forEach(function(e3) {
          r2 += e3.length + 1;
        }), f()[t3 >> 2] = r2, 0;
      }
      function Oa(e2) {
        if (D) return Ea(17, 1, e2);
        try {
          var t3 = Kt.getStreamFromFD(e2);
          return zt.close(t3), 0;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return e3.errno;
        }
      }
      var Ba = function(t3, n2, r2, o2) {
        for (var e2 = 0, a3 = 0; a3 < r2; a3++) {
          var i3 = f()[n2 >> 2], s2 = f()[n2 + 4 >> 2];
          n2 += 8;
          var u2 = zt.read(t3, l2(), i3, s2, o2);
          if (u2 < 0) return -1;
          if (e2 += u2, u2 < s2) break;
          typeof o2 != "undefined" && (o2 += u2);
        }
        return e2;
      };
      function Wa(e2, t3, n2, r2) {
        if (D) return Ea(18, 1, e2, t3, n2, r2);
        try {
          var o2 = Kt.getStreamFromFD(e2), a3 = Ba(o2, t3, n2);
          return f()[r2 >> 2] = a3, 0;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return e3.errno;
        }
      }
      function qa(e2, t3, n2, r2) {
        if (D) return Ea(19, 1, e2, t3, n2, r2);
        t3 = ra(t3), r2 = ra(r2);
        try {
          if (isNaN(t3)) return 61;
          var o2 = Kt.getStreamFromFD(e2);
          return zt.llseek(o2, t3, n2), Z[r2 >> 3] = BigInt(o2.position), o2.getdents && t3 === 0 && n2 === 0 && (o2.getdents = null), 0;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return e3.errno;
        }
      }
      var Ua = function(t3, n2, r2, o2) {
        for (var e2 = 0, a3 = 0; a3 < r2; a3++) {
          var i3 = f()[n2 >> 2], s2 = f()[n2 + 4 >> 2];
          n2 += 8;
          var u2 = zt.write(t3, l2(), i3, s2, o2);
          if (u2 < 0) return -1;
          e2 += u2, typeof o2 != "undefined" && (o2 += u2);
        }
        return e2;
      };
      function Va(e2, t3, n2, r2) {
        if (D) return Ea(20, 1, e2, t3, n2, r2);
        try {
          var o2 = Kt.getStreamFromFD(e2), a3 = Ua(o2, t3, n2);
          return f()[r2 >> 2] = a3, 0;
        } catch (e3) {
          if (typeof zt == "undefined" || e3.name !== "ErrnoError") throw e3;
          return e3.errno;
        }
      }
      var Ha = function(t3) {
        for (var e2 = t3.split("."), n2 = 0; n2 < 4; n2++) {
          var r2 = Number(e2[n2]);
          if (isNaN(r2)) return null;
          e2[n2] = r2;
        }
        return (e2[0] | e2[1] << 8 | e2[2] << 16 | e2[3] << 24) >>> 0;
      }, Ga = function(t3) {
        return parseInt(t3);
      }, za = function(t3) {
        var e2, n2, r2, o2, a3 = /^((?=.*::)(?!.*::.+::)(::)?([\dA-F]{1,4}:(:|\b)|){5}|([\dA-F]{1,4}:){6})((([\dA-F]{1,4}((?!\3)::|:\b|$))|(?!\2\3)){2}|(((2[0-4]|1\d|[1-9])?\d|25[0-5])\.?\b){4})$/i, i3 = [];
        if (!a3.test(t3)) return null;
        if (t3 === "::") return [0, 0, 0, 0, 0, 0, 0, 0];
        for (t3.startsWith("::") ? t3 = t3.replace("::", "Z:") : t3 = t3.replace("::", ":Z:"), t3.indexOf(".") > 0 ? (t3 = t3.replace(new RegExp("[.]", "g"), ":"), e2 = t3.split(":"), e2[e2.length - 4] = Ga(e2[e2.length - 4]) + Ga(e2[e2.length - 3]) * 256, e2[e2.length - 3] = Ga(e2[e2.length - 2]) + Ga(e2[e2.length - 1]) * 256, e2 = e2.slice(0, e2.length - 2)) : e2 = t3.split(":"), r2 = 0, o2 = 0, n2 = 0; n2 < e2.length; n2++) if (typeof e2[n2] == "string") if (e2[n2] === "Z") {
          for (o2 = 0; o2 < 8 - e2.length + 1; o2++) i3[n2 + o2] = 0;
          r2 = o2 - 1;
        } else i3[n2 + r2] = Ai(parseInt(e2[n2], 16));
        else i3[n2 + r2] = e2[n2];
        return [i3[1] << 16 | i3[0], i3[3] << 16 | i3[2], i3[5] << 16 | i3[4], i3[7] << 16 | i3[6]];
      }, ja = { address_map: { id: 1, addrs: {}, names: {} }, lookup_name: function(t3) {
        var e2 = Ha(t3);
        if (e2 !== null || (e2 = za(t3), e2 !== null)) return t3;
        var n2;
        if (ja.address_map.addrs[t3]) n2 = ja.address_map.addrs[t3];
        else {
          var r2 = ja.address_map.id++;
          G(r2 < 65535, "exceeded max address mappings of 65535"), n2 = "172.29." + (r2 & 255) + "." + (r2 & 65280), ja.address_map.names[n2] = t3, ja.address_map.addrs[t3] = n2;
        }
        return n2;
      }, lookup_addr: function(t3) {
        return ja.address_map.names[t3] ? ja.address_map.names[t3] : null;
      } }, Ka = function(t3) {
        var e2 = Ni(20), n2 = la(t3);
        f()[e2 >> 2] = n2;
        var r2 = Ni(4);
        f()[r2 >> 2] = 0, f()[e2 + 4 >> 2] = r2;
        var o2 = 2;
        _()[e2 + 8 >> 2] = o2, _()[e2 + 12 >> 2] = 4;
        var a3 = Ni(12);
        return f()[a3 >> 2] = a3 + 8, f()[a3 + 4 >> 2] = 0, _()[a3 + 8 >> 2] = Ha(ja.lookup_name(t3)), f()[e2 + 16 >> 2] = a3, e2;
      };
      function Qa(e2) {
        return D ? Ea(21, 1, e2) : Ka(jt(e2));
      }
      function Xa(e2) {
        return e2;
      }
      function Ya() {
        F("missing function: pj_sock_accept"), ke(-1);
      }
      function Ja() {
        F("missing function: pj_sock_connect"), ke(-1);
      }
      var Za = function(t3, n2) {
        for (var e2 = 0, r2 = 0; r2 <= n2; e2 += t3[r2++]) ;
        return e2;
      }, ei = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], ti = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], ni = function(t3, n2) {
        for (var e2 = new Date(t3.getTime()); n2 > 0; ) {
          var r2 = Yo(e2.getFullYear()), o2 = e2.getMonth(), a3 = (r2 ? ei : ti)[o2];
          if (n2 > a3 - e2.getDate()) n2 -= a3 - e2.getDate() + 1, e2.setDate(1), o2 < 11 ? e2.setMonth(o2 + 1) : (e2.setMonth(0), e2.setFullYear(e2.getFullYear() + 1));
          else return e2.setDate(e2.getDate() + n2), e2;
        }
        return e2;
      }, ri = function(t3, n2) {
        G(t3.length >= 0, "writeArrayToMemory array must have a length (should be an array or typed array)"), l2().set(t3, n2);
      }, oi = function(t3, n2, r2, o2) {
        var e2 = _()[o2 + 40 >> 2], a3 = { tm_sec: _()[o2 >> 2], tm_min: _()[o2 + 4 >> 2], tm_hour: _()[o2 + 8 >> 2], tm_mday: _()[o2 + 12 >> 2], tm_mon: _()[o2 + 16 >> 2], tm_year: _()[o2 + 20 >> 2], tm_wday: _()[o2 + 24 >> 2], tm_yday: _()[o2 + 28 >> 2], tm_isdst: _()[o2 + 32 >> 2], tm_gmtoff: _()[o2 + 36 >> 2], tm_zone: e2 ? jt(e2) : "" }, i3 = jt(r2), l3 = { "%c": "%a %b %d %H:%M:%S %Y", "%D": "%m/%d/%y", "%F": "%Y-%m-%d", "%h": "%b", "%r": "%I:%M:%S %p", "%R": "%H:%M", "%T": "%H:%M:%S", "%x": "%m/%d/%y", "%X": "%H:%M:%S", "%Ec": "%c", "%EC": "%C", "%Ex": "%m/%d/%y", "%EX": "%H:%M:%S", "%Ey": "%y", "%EY": "%Y", "%Od": "%d", "%Oe": "%e", "%OH": "%H", "%OI": "%I", "%Om": "%m", "%OM": "%M", "%OS": "%S", "%Ou": "%u", "%OU": "%U", "%OV": "%V", "%Ow": "%w", "%OW": "%W", "%Oy": "%y" };
        for (var s2 in l3) i3 = i3.replace(new RegExp(s2, "g"), l3[s2]);
        var u2 = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], c2 = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        function d3(e3, t4, n3) {
          for (var r3 = typeof e3 == "number" ? e3.toString() : e3 || ""; r3.length < t4; ) r3 = n3[0] + r3;
          return r3;
        }
        function m2(e3, t4) {
          return d3(e3, t4, "0");
        }
        function p2(e3, t4) {
          function n3(e4) {
            return e4 < 0 ? -1 : e4 > 0 ? 1 : 0;
          }
          var r3;
          return (r3 = n3(e3.getFullYear() - t4.getFullYear())) === 0 && (r3 = n3(e3.getMonth() - t4.getMonth())) === 0 && (r3 = n3(e3.getDate() - t4.getDate())), r3;
        }
        function f2(e3) {
          switch (e3.getDay()) {
            case 0:
              return new Date(e3.getFullYear() - 1, 11, 29);
            case 1:
              return e3;
            case 2:
              return new Date(e3.getFullYear(), 0, 3);
            case 3:
              return new Date(e3.getFullYear(), 0, 2);
            case 4:
              return new Date(e3.getFullYear(), 0, 1);
            case 5:
              return new Date(e3.getFullYear() - 1, 11, 31);
            case 6:
              return new Date(e3.getFullYear() - 1, 11, 30);
          }
        }
        function g2(e3) {
          var t4 = ni(new Date(e3.tm_year + 1900, 0, 1), e3.tm_yday), n3 = new Date(t4.getFullYear(), 0, 4), r3 = new Date(t4.getFullYear() + 1, 0, 4), o3 = f2(n3), a4 = f2(r3);
          return p2(o3, t4) <= 0 ? p2(a4, t4) <= 0 ? t4.getFullYear() + 1 : t4.getFullYear() : t4.getFullYear() - 1;
        }
        var h2 = { "%a": function(t4) {
          return u2[t4.tm_wday].substring(0, 3);
        }, "%A": function(t4) {
          return u2[t4.tm_wday];
        }, "%b": function(t4) {
          return c2[t4.tm_mon].substring(0, 3);
        }, "%B": function(t4) {
          return c2[t4.tm_mon];
        }, "%C": function(t4) {
          var e3 = t4.tm_year + 1900;
          return m2(e3 / 100 | 0, 2);
        }, "%d": function(t4) {
          return m2(t4.tm_mday, 2);
        }, "%e": function(t4) {
          return d3(t4.tm_mday, 2, " ");
        }, "%g": function(t4) {
          return g2(t4).toString().substring(2);
        }, "%G": function(t4) {
          return g2(t4);
        }, "%H": function(t4) {
          return m2(t4.tm_hour, 2);
        }, "%I": function(t4) {
          var e3 = t4.tm_hour;
          return e3 == 0 ? e3 = 12 : e3 > 12 && (e3 -= 12), m2(e3, 2);
        }, "%j": function(t4) {
          return m2(t4.tm_mday + Za(Yo(t4.tm_year + 1900) ? ei : ti, t4.tm_mon - 1), 3);
        }, "%m": function(t4) {
          return m2(t4.tm_mon + 1, 2);
        }, "%M": function(t4) {
          return m2(t4.tm_min, 2);
        }, "%n": function() {
          return "\n";
        }, "%p": function(t4) {
          return t4.tm_hour >= 0 && t4.tm_hour < 12 ? "AM" : "PM";
        }, "%S": function(t4) {
          return m2(t4.tm_sec, 2);
        }, "%t": function() {
          return "	";
        }, "%u": function(t4) {
          return t4.tm_wday || 7;
        }, "%U": function(t4) {
          var e3 = t4.tm_yday + 7 - t4.tm_wday;
          return m2(Math.floor(e3 / 7), 2);
        }, "%V": function(t4) {
          var e3 = Math.floor((t4.tm_yday + 7 - (t4.tm_wday + 6) % 7) / 7);
          if ((t4.tm_wday + 371 - t4.tm_yday - 2) % 7 <= 2 && e3++, e3) {
            if (e3 == 53) {
              var r3 = (t4.tm_wday + 371 - t4.tm_yday) % 7;
              r3 != 4 && (r3 != 3 || !Yo(t4.tm_year)) && (e3 = 1);
            }
          } else {
            e3 = 52;
            var n3 = (t4.tm_wday + 7 - t4.tm_yday - 1) % 7;
            (n3 == 4 || n3 == 5 && Yo(t4.tm_year % 400 - 1)) && e3++;
          }
          return m2(e3, 2);
        }, "%w": function(t4) {
          return t4.tm_wday;
        }, "%W": function(t4) {
          var e3 = t4.tm_yday + 7 - (t4.tm_wday + 6) % 7;
          return m2(Math.floor(e3 / 7), 2);
        }, "%y": function(t4) {
          return (t4.tm_year + 1900).toString().substring(2);
        }, "%Y": function(t4) {
          return t4.tm_year + 1900;
        }, "%z": function(t4) {
          var e3 = t4.tm_gmtoff, n3 = e3 >= 0;
          return e3 = Math.abs(e3) / 60, e3 = e3 / 60 * 100 + e3 % 60, (n3 ? "+" : "-") + ("0000" + e3).slice(-4);
        }, "%Z": function(t4) {
          return t4.tm_zone;
        }, "%%": function() {
          return "%";
        } };
        i3 = i3.replace(/%%/g, "\0\0");
        for (var s2 in h2) i3.includes(s2) && (i3 = i3.replace(new RegExp(s2, "g"), h2[s2](a3)));
        i3 = i3.replace(/\0\0/g, "%");
        var y2 = Dt(i3, false);
        return y2.length > n2 ? 0 : (ri(y2, t3), y2.length - 1);
      }, ai = function(t3, n2, r2, o2, a3) {
        return oi(t3, n2, r2, o2);
      };
      function ii(e2) {
        var t3 = y["_" + e2];
        return G(t3, "Cannot call unknown function " + e2 + ", make sure it is exported"), t3;
      }
      var li = function(t3) {
        var e2 = It(t3) + 1, n2 = il(e2);
        return Io(t3, n2, e2), n2;
      }, si = function(t3, n2, r2, o2, a3) {
        var e2 = { string: function(t4) {
          var e3 = 0;
          return t4 != null && t4 !== 0 && (e3 = li(t4)), e3;
        }, array: function(t4) {
          var e3 = il(t4.length);
          return ri(t4, e3), e3;
        } };
        function i3(e3) {
          return n2 === "string" ? jt(e3) : n2 === "boolean" ? !!e3 : e3;
        }
        var l3 = ii(t3), s2 = [], u2 = 0;
        if (G(n2 !== "array", 'Return type should not be "array".'), o2) for (var c2 = 0; c2 < o2.length; c2++) {
          var d3 = e2[r2[c2]];
          d3 ? (u2 === 0 && (u2 = ol()), s2[c2] = d3(o2[c2])) : s2[c2] = o2[c2];
        }
        var m2 = l3.apply(null, s2);
        function p2(e3) {
          return u2 !== 0 && al(u2), i3(e3);
        }
        return m2 = p2(m2), m2;
      };
      function ui(e2, t3, n2, r2) {
        return function() {
          return si(e2, t3, n2, arguments, r2);
        };
      }
      function ci(e2, t3) {
        G(e2 < 16384), e2 < 128 ? t3.push(e2) : t3.push(e2 % 128 | 128, e2 >> 7);
      }
      function di(e2) {
        for (var t3 = { i: "i32", j: "i64", f: "f32", d: "f64", p: "i32" }, n2 = { parameters: [], results: e2[0] == "v" ? [] : [t3[e2[0]]] }, r2 = 1; r2 < e2.length; ++r2) G(e2[r2] in t3, "invalid signature char: " + e2[r2]), n2.parameters.push(t3[e2[r2]]);
        return n2;
      }
      function mi(e2, t3) {
        var n2 = e2.slice(0, 1), r2 = e2.slice(1), o2 = { i: 127, p: 127, j: 126, f: 125, d: 124 };
        t3.push(96), ci(r2.length, t3);
        for (var a3 = 0; a3 < r2.length; ++a3) G(r2[a3] in o2, "invalid signature char: " + r2[a3]), t3.push(o2[r2[a3]]);
        n2 == "v" ? t3.push(0) : t3.push(1, o2[n2]);
      }
      function pi(e2, t3) {
        if (typeof WebAssembly.Function == "function") return new WebAssembly.Function(di(t3), e2);
        var n2 = [1];
        mi(t3, n2);
        var r2 = [0, 97, 115, 109, 1, 0, 0, 0, 1];
        ci(n2.length, r2), r2.push.apply(r2, n2), r2.push(2, 7, 1, 1, 101, 1, 102, 0, 0, 7, 5, 1, 1, 102, 0, 0);
        var o2 = new WebAssembly.Module(new Uint8Array(r2)), a3 = new WebAssembly.Instance(o2, { e: { f: e2 } }), i3 = a3.exports.f;
        return i3;
      }
      function _i(e2, t3) {
        if (fi) for (var n2 = e2; n2 < e2 + t3; n2++) {
          var r2 = sn(n2);
          r2 && fi.set(r2, n2);
        }
      }
      var fi = void 0;
      function gi(e2) {
        return fi || (fi = /* @__PURE__ */ new WeakMap(), _i(0, oe.length)), fi.get(e2) || 0;
      }
      var hi = [];
      function yi() {
        if (hi.length) return hi.pop();
        try {
          oe.grow(1);
        } catch (e2) {
          throw e2 instanceof RangeError ? "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH." : e2;
        }
        return oe.length - 1;
      }
      var Ci = function(t3, n2) {
        return oe.set(t3, n2);
      };
      function bi(e2, t3) {
        G(typeof e2 != "undefined");
        var n2 = gi(e2);
        if (n2) return n2;
        var r2 = yi();
        try {
          Ci(r2, e2);
        } catch (n3) {
          if (!(n3 instanceof TypeError)) throw n3;
          G(typeof t3 != "undefined", "Missing signature argument to addFunction: " + e2);
          var o2 = pi(e2, t3);
          Ci(r2, o2);
        }
        return fi.set(e2, r2), r2;
      }
      en.init();
      var vi = function(t3, n2, r2, o2) {
        t3 || (t3 = this), this.parent = t3, this.mount = t3.mount, this.mounted = null, this.id = zt.nextInode++, this.name = n2, this.mode = r2, this.node_ops = {}, this.stream_ops = {}, this.rdev = o2;
      }, Si = 365, Ri = 146;
      Object.defineProperties(vi.prototype, { read: { get: function() {
        return (this.mode & Si) === Si;
      }, set: function(t3) {
        t3 ? this.mode |= Si : this.mode &= ~Si;
      } }, write: { get: function() {
        return (this.mode & Ri) === Ri;
      }, set: function(t3) {
        t3 ? this.mode |= Ri : this.mode &= ~Ri;
      } }, isFolder: { get: function() {
        return zt.isDir(this.mode);
      } }, isDevice: { get: function() {
        return zt.isChrdev(this.mode);
      } } }), zt.FSNode = vi, zt.createPreloadedFile = Ot, zt.staticInit(), Vt = { EPERM: 63, ENOENT: 44, ESRCH: 71, EINTR: 27, EIO: 29, ENXIO: 60, E2BIG: 1, ENOEXEC: 45, EBADF: 8, ECHILD: 12, EAGAIN: 6, EWOULDBLOCK: 6, ENOMEM: 48, EACCES: 2, EFAULT: 21, ENOTBLK: 105, EBUSY: 10, EEXIST: 20, EXDEV: 75, ENODEV: 43, ENOTDIR: 54, EISDIR: 31, EINVAL: 28, ENFILE: 41, EMFILE: 33, ENOTTY: 59, ETXTBSY: 74, EFBIG: 22, ENOSPC: 51, ESPIPE: 70, EROFS: 69, EMLINK: 34, EPIPE: 64, EDOM: 18, ERANGE: 68, ENOMSG: 49, EIDRM: 24, ECHRNG: 106, EL2NSYNC: 156, EL3HLT: 107, EL3RST: 108, ELNRNG: 109, EUNATCH: 110, ENOCSI: 111, EL2HLT: 112, EDEADLK: 16, ENOLCK: 46, EBADE: 113, EBADR: 114, EXFULL: 115, ENOANO: 104, EBADRQC: 103, EBADSLT: 102, EDEADLOCK: 16, EBFONT: 101, ENOSTR: 100, ENODATA: 116, ETIME: 117, ENOSR: 118, ENONET: 119, ENOPKG: 120, EREMOTE: 121, ENOLINK: 47, EADV: 122, ESRMNT: 123, ECOMM: 124, EPROTO: 65, EMULTIHOP: 36, EDOTDOT: 125, EBADMSG: 9, ENOTUNIQ: 126, EBADFD: 127, EREMCHG: 128, ELIBACC: 129, ELIBBAD: 130, ELIBSCN: 131, ELIBMAX: 132, ELIBEXEC: 133, ENOSYS: 52, ENOTEMPTY: 55, ENAMETOOLONG: 37, ELOOP: 32, EOPNOTSUPP: 138, EPFNOSUPPORT: 139, ECONNRESET: 15, ENOBUFS: 42, EAFNOSUPPORT: 5, EPROTOTYPE: 67, ENOTSOCK: 57, ENOPROTOOPT: 50, ESHUTDOWN: 140, ECONNREFUSED: 14, EADDRINUSE: 3, ECONNABORTED: 13, ENETUNREACH: 40, ENETDOWN: 38, ETIMEDOUT: 73, EHOSTDOWN: 142, EHOSTUNREACH: 23, EINPROGRESS: 26, EALREADY: 7, EDESTADDRREQ: 17, EMSGSIZE: 35, EPROTONOSUPPORT: 66, ESOCKTNOSUPPORT: 137, EADDRNOTAVAIL: 4, ENETRESET: 39, EISCONN: 30, ENOTCONN: 53, ETOOMANYREFS: 141, EUSERS: 136, EDQUOT: 19, ESTALE: 72, ENOTSUP: 138, ENOMEDIUM: 148, EILSEQ: 25, EOVERFLOW: 61, ECANCELED: 11, ENOTRECOVERABLE: 56, EOWNERDEAD: 62, ESTRPIPE: 135 }, jn(), Zn = y.BindingError = (function(e2) {
        function t3(t4) {
          var n2;
          return n2 = e2.call(this, t4) || this, n2.name = "BindingError", n2;
        }
        return babelHelpers.inheritsLoose(t3, e2), t3;
      })(babelHelpers.wrapNativeSuper(Error)), tr = y.InternalError = (function(e2) {
        function t3(t4) {
          var n2;
          return n2 = e2.call(this, t4) || this, n2.name = "InternalError", n2;
        }
        return babelHelpers.inheritsLoose(t3, e2), t3;
      })(babelHelpers.wrapNativeSuper(Error)), Ar(), Er(), Zr(), oo = y.UnboundTypeError = ro(Error, "UnboundTypeError"), _o(), Co(), y.requestFullscreen = function(t3, n2) {
        ga.requestFullscreen(t3, n2);
      }, y.requestFullScreen = function() {
        ga.requestFullScreen();
      }, y.requestAnimationFrame = function(t3) {
        ga.requestAnimationFrame(t3);
      }, y.setCanvasSize = function(t3, n2, r2) {
        ga.setCanvasSize(t3, n2, r2);
      }, y.pauseMainLoop = function() {
        ga.mainLoop.pause();
      }, y.resumeMainLoop = function() {
        ga.mainLoop.resume();
      }, y.getUserMedia = function() {
        ga.getUserMedia();
      }, y.createContext = function(t3, n2, r2, o2) {
        return ga.createContext(t3, n2, r2, o2);
      };
      var Li = {}, Ei = {}, ki = [null, Qt, rn, Mn, Fn, On, Bn, Wn, qn, Un, Vn, Hn, Gn, aa, ia, Aa, Fa, Oa, Wa, qa, Va, Qa];
      function Ii() {
        qe("fetchSettings");
      }
      var Ti = { _ZN6webrtc14RTPVideoHeaderC1ERKS0_: mn, _ZN6webrtc14RTPVideoHeaderC1Ev: pn, _ZN6webrtc14RTPVideoHeaderD1Ev: _n, _ZN6webrtc18EncodedImageBuffer6CreateEm: fn, __assert_fail: gn, __cxa_begin_catch: Cn, __cxa_end_catch: vn, __cxa_find_matching_catch_2: En, __cxa_find_matching_catch_3: kn, __cxa_find_matching_catch_4: In, __cxa_get_exception_ptr: Tn, __cxa_rethrow: Dn, __cxa_throw: xn, __cxa_uncaught_exceptions: $n, __emscripten_init_main_thread_js: Pn, __emscripten_thread_cleanup: Nn, __pthread_create_js: wn, __resumeException: Rn, __syscall_fcntl64: Fn, __syscall_fstat64: On, __syscall_ioctl: Bn, __syscall_lstat64: Wn, __syscall_mkdirat: qn, __syscall_newfstatat: Un, __syscall_openat: Vn, __syscall_stat64: Hn, __syscall_unlinkat: Gn, _embind_register_bigint: lr, _embind_register_bool: ur, _embind_register_class: lo, _embind_register_class_constructor: mo, _embind_register_class_function: po, _embind_register_emval: vo, _embind_register_float: Ro, _embind_register_function: Lo, _embind_register_integer: Eo, _embind_register_memory_view: ko, _embind_register_std_string: To, _embind_register_std_wstring: Ao, _embind_register_void: Fo, _emscripten_get_now_is_monotonic: Bo, _emscripten_notify_mailbox_postmessage: Ho, _emscripten_set_offscreencanvas_size: Go, _emscripten_thread_mailbox_await: Uo, _emscripten_thread_set_strongref: zo, _emscripten_throw_longjmp: jo, _emval_decref: ho, _emval_incref: Ko, _emval_take_value: Xo, _localtime_js: oa, _mmap_js: aa, _munmap_js: ia, _tzset_js: sa, abort: ua, call_init_capture_driver_js: nt, call_init_playback_driver_js: at, call_sendto: tt, call_start_capture_js: rt, call_start_desktop_capture_js: st, call_start_playback_js: it, call_start_video_capture_js: ct, call_stop_capture_js: ot, call_stop_desktop_capture_js: ut, call_stop_playback_js: lt, call_stop_video_capture_js: dt, emscripten_async_call: ha, emscripten_check_blocking_allowed: ya, emscripten_console_error: Ca, emscripten_date_now: ba, emscripten_exit_with_live_runtime: va, emscripten_get_heap_max: Ra, emscripten_get_now: _a, emscripten_num_logical_cores: La, emscripten_receive_on_main_thread_js: Ia, emscripten_resize_heap: Da, emscripten_runtime_keepalive_pop: xa, emscripten_runtime_keepalive_push: $a, environ_get: Aa, environ_sizes_get: Fa, exit: Yt, fd_close: Oa, fd_read: Wa, fd_seek: qa, fd_write: Va, get_persistent_directory_path_js: Ke, get_random_bytes_js: Qe, gethostbyname: Qa, hkdf_extract_and_expand_js: Xe, hmac_sha256_create_js: Ye, invoke_diii: Ms, invoke_fiii: Ns, invoke_i: Fl, invoke_idi: Ul, invoke_ii: yl, invoke_iid: Is, invoke_iif: Ql, invoke_iii: hl, invoke_iiii: bl, invoke_iiiii: El, invoke_iiiiid: $s, invoke_iiiiii: xl, invoke_iiiiiii: vl, invoke_iiiiiiii: Tl, invoke_iiiiiiiii: Rl, invoke_iiiiiiiiii: Il, invoke_iiiiiiiiiii: Yl, invoke_iiiiiiiiiiii: rs, invoke_iiiiiiiiiiiii: Rs, invoke_iiiiiiiiiiiiiii: Ml, invoke_iiiiiiiiiiiiiiiii: wl, invoke_iiiiiiiij: bs, invoke_iiiiiiij: vs, invoke_iiiiiij: is, invoke_iiiiiijiiii: Ss, invoke_iiiiij: Ts, invoke_iiiij: Kl, invoke_iiij: jl, invoke_iiijddddddd: ms, invoke_iiijjiiii: gs, invoke_iij: Vl, invoke_iijd: ps, invoke_iiji: Es, invoke_iijiii: os, invoke_iijijijiji: Ls, invoke_iijj: zl, invoke_iijjjiiii: _s, invoke_iijjjj: Xl, invoke_iijjjji: ds, invoke_ij: ns, invoke_iji: Wl, invoke_j: Ol, invoke_ji: Bl, invoke_jii: Ds, invoke_jiii: kl, invoke_jiiii: Ps, invoke_jiiiiiiii: Cs, invoke_jiij: ys, invoke_jij: Zl, invoke_v: Cl, invoke_vi: Sl, invoke_vid: ql, invoke_viddjjii: fs, invoke_vif: as, invoke_vii: gl, invoke_viif: Fs, invoke_viii: fl, invoke_viiii: Ll, invoke_viiiii: Dl, invoke_viiiiii: Al, invoke_viiiiiii: Nl, invoke_viiiiiiii: Pl, invoke_viiiiiiiii: $l, invoke_viiiiiiiiii: ws, invoke_viiiiiiiiiiii: ls, invoke_viiiiiiiiiiiii: ss, invoke_viiiiiiiiiiiiiii: As, invoke_viiiiiiiiiiiiiiiiiiiiiiiiiiiiiii: cs, invoke_viiiiiiij: us, invoke_viiiiiji: ks, invoke_viij: Gl, invoke_viiji: xs, invoke_viijj: ts, invoke_vij: Jl, invoke_viji: es, invoke_vijj: Hl, invoke_vijji: hs, is_participant_known_contact_js: Je, llvm_eh_typeid_for: Xa, loggingCallback_js: mt, memory: W || y.wasmMemory, on_call_event_js: je, pj_sock_accept: Ya, pj_sock_connect: Ja, renderVideoFrame_js: Ze, sendSignalingXMPP_js: et, strftime_l: ai }, Di = Be(), xi = xe("__wasm_call_ctors"), $i = xe("__cxa_free_exception"), Pi = y._free = xe("free"), Ni = y._malloc = xe("malloc"), Mi = y._pthread_self = function() {
        return (Mi = y._pthread_self = q.pthread_self)();
      }, wi = xe("__errno_location"), Ai = xe("htons"), Fi = y._fflush = xe("fflush"), Oi = y.__emscripten_tls_init = xe("_emscripten_tls_init"), Bi = xe("emscripten_builtin_memalign"), Wi = xe("__getTypeName"), qi = y.__embind_initialize_bindings = xe("_embind_initialize_bindings"), Ui = y.__emscripten_thread_init = xe("_emscripten_thread_init"), Vi = y.__emscripten_thread_crashed = xe("_emscripten_thread_crashed"), Hi = xe("emscripten_main_thread_process_queued_calls"), Gi = xe("emscripten_main_runtime_thread_id"), zi = xe("_emscripten_run_in_main_runtime_thread_js"), ji = xe("emscripten_dispatch_to_thread_"), Ki = function() {
        return (Ki = q.emscripten_stack_get_base)();
      }, Qi = function() {
        return (Qi = q.emscripten_stack_get_end)();
      }, Xi = xe("_emscripten_thread_free_data"), Yi = y.__emscripten_thread_exit = xe("_emscripten_thread_exit"), Ji = y.__emscripten_check_mailbox = xe("_emscripten_check_mailbox"), Zi = xe("setThrew"), el = xe("setTempRet0"), tl = function() {
        return (tl = q.emscripten_stack_init)();
      }, nl = function(t3, n2) {
        return (nl = q.emscripten_stack_set_limits)(t3, n2);
      }, rl = function() {
        return (rl = q.emscripten_stack_get_free)();
      }, ol = xe("stackSave"), al = xe("stackRestore"), il = xe("stackAlloc"), ll = function() {
        return (ll = q.emscripten_stack_get_current)();
      }, sl = xe("__cxa_decrement_exception_refcount"), ul = xe("__cxa_increment_exception_refcount"), cl = y.___get_exception_message = xe("__get_exception_message"), dl = xe("__cxa_can_catch"), ml = xe("__cxa_is_pointer_type"), pl = y.___start_em_js = 1173048, _l = y.___stop_em_js = 1179565;
      function fl(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function gl(e2, t3, n2) {
        var r2 = ol();
        try {
          sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function hl(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function yl(e2, t3) {
        var n2 = ol();
        try {
          return sn(e2)(t3);
        } catch (e3) {
          if (al(n2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Cl(e2) {
        var t3 = ol();
        try {
          sn(e2)();
        } catch (e3) {
          if (al(t3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function bl(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function vl(e2, t3, n2, r2, o2, a3, i3) {
        var l3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3);
        } catch (e3) {
          if (al(l3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Sl(e2, t3) {
        var n2 = ol();
        try {
          sn(e2)(t3);
        } catch (e3) {
          if (al(n2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Rl(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2);
        } catch (e3) {
          if (al(u2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ll(e2, t3, n2, r2, o2) {
        var a3 = ol();
        try {
          sn(e2)(t3, n2, r2, o2);
        } catch (e3) {
          if (al(a3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function El(e2, t3, n2, r2, o2) {
        var a3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2);
        } catch (e3) {
          if (al(a3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function kl(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function Il(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2) {
        var c2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2);
        } catch (e3) {
          if (al(c2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Tl(e2, t3, n2, r2, o2, a3, i3, l3) {
        var s2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3);
        } catch (e3) {
          if (al(s2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Dl(e2, t3, n2, r2, o2, a3) {
        var i3 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3);
        } catch (e3) {
          if (al(i3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function xl(e2, t3, n2, r2, o2, a3) {
        var i3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3);
        } catch (e3) {
          if (al(i3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function $l(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2) {
        var c2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2);
        } catch (e3) {
          if (al(c2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Pl(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2);
        } catch (e3) {
          if (al(u2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Nl(e2, t3, n2, r2, o2, a3, i3, l3) {
        var s2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3);
        } catch (e3) {
          if (al(s2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ml(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2) {
        var f2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2);
        } catch (e3) {
          if (al(f2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function wl(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2, f2, g2) {
        var h2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2, f2, g2);
        } catch (e3) {
          if (al(h2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Al(e2, t3, n2, r2, o2, a3, i3) {
        var l3 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3);
        } catch (e3) {
          if (al(l3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Fl(e2) {
        var t3 = ol();
        try {
          return sn(e2)();
        } catch (e3) {
          if (al(t3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ol(e2) {
        var t3 = ol();
        try {
          return sn(e2)();
        } catch (e3) {
          if (al(t3), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function Bl(e2, t3) {
        var n2 = ol();
        try {
          return sn(e2)(t3);
        } catch (e3) {
          if (al(n2), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function Wl(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ql(e2, t3, n2) {
        var r2 = ol();
        try {
          sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ul(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Vl(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Hl(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Gl(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function zl(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function jl(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Kl(e2, t3, n2, r2, o2) {
        var a3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2);
        } catch (e3) {
          if (al(a3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ql(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Xl(e2, t3, n2, r2, o2, a3) {
        var i3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3);
        } catch (e3) {
          if (al(i3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Yl(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2) {
        var d3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2);
        } catch (e3) {
          if (al(d3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Jl(e2, t3, n2) {
        var r2 = ol();
        try {
          sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Zl(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function es(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ts(e2, t3, n2, r2, o2) {
        var a3 = ol();
        try {
          sn(e2)(t3, n2, r2, o2);
        } catch (e3) {
          if (al(a3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ns(e2, t3) {
        var n2 = ol();
        try {
          return sn(e2)(t3);
        } catch (e3) {
          if (al(n2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function rs(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3) {
        var m2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3);
        } catch (e3) {
          if (al(m2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function os(e2, t3, n2, r2, o2, a3) {
        var i3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3);
        } catch (e3) {
          if (al(i3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function as(e2, t3, n2) {
        var r2 = ol();
        try {
          sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function is(e2, t3, n2, r2, o2, a3, i3) {
        var l3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3);
        } catch (e3) {
          if (al(l3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ls(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2) {
        var p2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2);
        } catch (e3) {
          if (al(p2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ss(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2) {
        var _2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2);
        } catch (e3) {
          if (al(_2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function us(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2);
        } catch (e3) {
          if (al(u2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function cs(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2, f2, g2, h2, y2, C2, b2, v2, S2, R2, L2, E2, k2, I2, T2, D2, x2, $2) {
        var P2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2, f2, g2, h2, y2, C2, b2, v2, S2, R2, L2, E2, k2, I2, T2, D2, x2, $2);
        } catch (e3) {
          if (al(P2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ds(e2, t3, n2, r2, o2, a3, i3) {
        var l3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3);
        } catch (e3) {
          if (al(l3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ms(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2) {
        var d3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2);
        } catch (e3) {
          if (al(d3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ps(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function _s(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2);
        } catch (e3) {
          if (al(u2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function fs(e2, t3, n2, r2, o2, a3, i3, l3) {
        var s2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3);
        } catch (e3) {
          if (al(s2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function gs(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2);
        } catch (e3) {
          if (al(u2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function hs(e2, t3, n2, r2, o2) {
        var a3 = ol();
        try {
          sn(e2)(t3, n2, r2, o2);
        } catch (e3) {
          if (al(a3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ys(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function Cs(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2);
        } catch (e3) {
          if (al(u2), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function bs(e2, t3, n2, r2, o2, a3, i3, l3, s2) {
        var u2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2);
        } catch (e3) {
          if (al(u2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function vs(e2, t3, n2, r2, o2, a3, i3, l3) {
        var s2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3);
        } catch (e3) {
          if (al(s2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ss(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2) {
        var d3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2);
        } catch (e3) {
          if (al(d3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Rs(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2) {
        var p2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2);
        } catch (e3) {
          if (al(p2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ls(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2) {
        var c2 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2);
        } catch (e3) {
          if (al(c2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Es(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ks(e2, t3, n2, r2, o2, a3, i3, l3) {
        var s2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3);
        } catch (e3) {
          if (al(s2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Is(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ts(e2, t3, n2, r2, o2, a3) {
        var i3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3);
        } catch (e3) {
          if (al(i3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ds(e2, t3, n2) {
        var r2 = ol();
        try {
          return sn(e2)(t3, n2);
        } catch (e3) {
          if (al(r2), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function xs(e2, t3, n2, r2, o2) {
        var a3 = ol();
        try {
          sn(e2)(t3, n2, r2, o2);
        } catch (e3) {
          if (al(a3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function $s(e2, t3, n2, r2, o2, a3) {
        var i3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2, a3);
        } catch (e3) {
          if (al(i3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ps(e2, t3, n2, r2, o2) {
        var a3 = ol();
        try {
          return sn(e2)(t3, n2, r2, o2);
        } catch (e3) {
          if (al(a3), !(e3 instanceof $e)) throw e3;
          return Zi(1, 0), BigInt(0);
        }
      }
      function Ns(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Ms(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          return sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function ws(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2) {
        var d3 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2);
        } catch (e3) {
          if (al(d3), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function As(e2, t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2, f2) {
        var g2 = ol();
        try {
          sn(e2)(t3, n2, r2, o2, a3, i3, l3, s2, u2, c2, d3, m2, p2, _2, f2);
        } catch (e3) {
          if (al(g2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      function Fs(e2, t3, n2, r2) {
        var o2 = ol();
        try {
          sn(e2)(t3, n2, r2);
        } catch (e3) {
          if (al(o2), !(e3 instanceof $e)) throw e3;
          Zi(1, 0);
        }
      }
      y.keepRuntimeAlive = me, y.wasmMemory = W, y.GROWABLE_HEAP_U8 = d2, y.GROWABLE_HEAP_F32 = g, y.ccall = si, y.cwrap = ui, y.addFunction = bi, y.writeArrayToMemory = ri, y.ExitStatus = pt, y.FS = zt, y.PThread = en, y.registeredTypes = Yn;
      var Os = ["writeI53ToI64", "writeI53ToI64Clamped", "writeI53ToI64Signaling", "writeI53ToU64Clamped", "writeI53ToU64Signaling", "readI53FromI64", "readI53FromU64", "convertI32PairToI53", "convertI32PairToI53Checked", "convertU32PairToI53", "inetNtop4", "inetNtop6", "readSockaddr", "writeSockaddr", "getCallstack", "emscriptenLog", "convertPCtoSourceLocation", "readEmAsmArgs", "jstoi_s", "listenOnce", "autoResumeAudioContext", "getDynCaller", "dynCall", "asmjsMangle", "getNativeTypeSize", "STACK_SIZE", "STACK_ALIGN", "POINTER_SIZE", "ASSERTIONS", "removeFunction", "reallyNegative", "unSign", "strLen", "reSign", "formatString", "intArrayToString", "AsciiToString", "registerKeyEventCallback", "maybeCStringToJsString", "findEventTarget", "findCanvasEventTarget", "getBoundingClientRect", "fillMouseEventData", "registerMouseEventCallback", "registerWheelEventCallback", "registerUiEventCallback", "registerFocusEventCallback", "fillDeviceOrientationEventData", "registerDeviceOrientationEventCallback", "fillDeviceMotionEventData", "registerDeviceMotionEventCallback", "screenOrientation", "fillOrientationChangeEventData", "registerOrientationChangeEventCallback", "fillFullscreenChangeEventData", "registerFullscreenChangeEventCallback", "JSEvents_requestFullscreen", "JSEvents_resizeCanvasForFullscreen", "registerRestoreOldStyle", "hideEverythingExceptGivenElement", "restoreHiddenElements", "setLetterbox", "softFullscreenResizeWebGLRenderTarget", "doRequestFullscreen", "fillPointerlockChangeEventData", "registerPointerlockChangeEventCallback", "registerPointerlockErrorEventCallback", "requestPointerLock", "fillVisibilityChangeEventData", "registerVisibilityChangeEventCallback", "registerTouchEventCallback", "fillGamepadEventData", "registerGamepadEventCallback", "registerBeforeUnloadEventCallback", "fillBatteryEventData", "battery", "registerBatteryEventCallback", "setCanvasElementSizeCallingThread", "setCanvasElementSizeMainThread", "setCanvasElementSize", "getCanvasSizeCallingThread", "getCanvasSizeMainThread", "getCanvasElementSize", "jsStackTrace", "stackTrace", "checkWasiClock", "wasiRightsToMuslOFlags", "wasiOFlagsToMuslOFlags", "createDyncallWrapper", "setImmediateWrapped", "clearImmediateWrapped", "polyfillSetImmediate", "getPromise", "makePromise", "idsToPromises", "makePromiseCallback", "getSocketFromFD", "getSocketAddress", "_setNetworkCallback", "heapObjectForWebGLType", "heapAccessShiftForWebGLHeap", "webgl_enable_ANGLE_instanced_arrays", "webgl_enable_OES_vertex_array_object", "webgl_enable_WEBGL_draw_buffers", "webgl_enable_WEBGL_multi_draw", "emscriptenWebGLGet", "computeUnpackAlignedImageSize", "colorChannelsInGlTextureFormat", "emscriptenWebGLGetTexPixelData", "__glGenObject", "emscriptenWebGLGetUniform", "webglGetUniformLocation", "webglPrepareUniformLocationsBeforeFirstUse", "webglGetLeftBracePos", "emscriptenWebGLGetVertexAttrib", "__glGetActiveAttribOrUniform", "writeGLArray", "emscripten_webgl_destroy_context_before_on_calling_thread", "registerWebGlEventCallback", "runAndAbortIfError", "SDL_unicode", "SDL_ttfContext", "SDL_audio", "GLFW_Window", "ALLOC_NORMAL", "ALLOC_STACK", "allocate", "writeStringToMemory", "writeAsciiToMemory", "registerInheritedInstance", "unregisterInheritedInstance", "enumReadValueFromPointer", "validateThis", "getStringOrSymbol", "craftEmvalAllocator", "emval_get_global", "emval_lookupTypes", "emval_allocateDestructors", "emval_addMethodCaller"];
      Os.forEach(He);
      var Bs = ["run", "addOnPreRun", "addOnInit", "addOnPreMain", "addOnExit", "addOnPostRun", "addRunDependency", "removeRunDependency", "FS_createFolder", "FS_createPath", "FS_createDataFile", "FS_createLazyFile", "FS_createLink", "FS_createDevice", "FS_unlink", "out", "err", "callMain", "abort", "wasmTable", "wasmExports", "stackAlloc", "stackSave", "stackRestore", "getTempRet0", "setTempRet0", "GROWABLE_HEAP_I8", "GROWABLE_HEAP_I16", "GROWABLE_HEAP_U16", "GROWABLE_HEAP_I32", "GROWABLE_HEAP_U32", "GROWABLE_HEAP_F64", "writeStackCookie", "checkStackCookie", "MAX_INT53", "MIN_INT53", "bigintToI53Checked", "ptrToString", "zeroMemory", "exitJS", "getHeapMax", "growMemory", "ENV", "MONTH_DAYS_REGULAR", "MONTH_DAYS_LEAP", "MONTH_DAYS_REGULAR_CUMULATIVE", "MONTH_DAYS_LEAP_CUMULATIVE", "isLeapYear", "ydayFromDate", "arraySum", "addDays", "ERRNO_CODES", "ERRNO_MESSAGES", "setErrNo", "inetPton4", "inetPton6", "DNS", "getHostByName", "Protocols", "Sockets", "initRandomFill", "randomFill", "timers", "warnOnce", "UNWIND_CACHE", "readEmAsmArgsArray", "jstoi_q", "getExecutableName", "setWasmTableEntry", "getWasmTableEntry", "handleException", "runtimeKeepalivePush", "runtimeKeepalivePop", "callUserCallback", "maybeExit", "safeSetTimeout", "asyncLoad", "alignMemory", "mmapAlloc", "handleAllocatorInit", "HandleAllocator", "getCFunc", "uleb128Encode", "sigToWasmTypes", "generateFuncType", "convertJsFunctionToWasm", "freeTableIndexes", "functionsInTableMap", "getEmptyTableSlot", "updateTableMap", "getFunctionAddress", "setValue", "getValue", "PATH", "PATH_FS", "UTF8Decoder", "UTF8ArrayToString", "UTF8ToString", "stringToUTF8Array", "stringToUTF8", "lengthBytesUTF8", "intArrayFromString", "stringToAscii", "UTF16Decoder", "UTF16ToString", "stringToUTF16", "lengthBytesUTF16", "UTF32ToString", "stringToUTF32", "lengthBytesUTF32", "stringToNewUTF8", "stringToUTF8OnStack", "JSEvents", "specialHTMLTargets", "currentFullscreenStrategy", "restoreOldWindowedStyle", "demangle", "demangleAll", "getEnvStrings", "doReadv", "doWritev", "promiseMap", "uncaughtExceptionCount", "exceptionLast", "exceptionCaught", "ExceptionInfo", "findMatchingCatch", "getExceptionMessageCommon", "incrementExceptionRefcount", "decrementExceptionRefcount", "getExceptionMessage", "Browser", "setMainLoop", "wget", "SYSCALLS", "preloadPlugins", "FS_createPreloadedFile", "FS_modeStringToFlags", "FS_getMode", "FS_stdin_getChar_buffer", "FS_stdin_getChar", "MEMFS", "TTY", "PIPEFS", "SOCKFS", "tempFixedLengthArray", "miniTempWebGLFloatBuffers", "miniTempWebGLIntBuffers", "GL", "emscripten_webgl_power_preferences", "AL", "GLUT", "EGL", "GLEW", "IDBStore", "SDL", "SDL_gfx", "GLFW", "allocateUTF8", "allocateUTF8OnStack", "terminateWorker", "killThread", "cleanupThread", "registerTLSInit", "cancelThread", "spawnThread", "exitOnMainThread", "proxyToMainThread", "emscripten_receive_on_main_thread_js_callArgs", "invokeEntryPoint", "checkMailbox", "InternalError", "BindingError", "throwInternalError", "throwBindingError", "awaitingDependencies", "typeDependencies", "tupleRegistrations", "structRegistrations", "sharedRegisterType", "whenDependentTypesAreResolved", "embind_charCodes", "embind_init_charCodes", "readLatin1String", "getTypeName", "heap32VectorToArray", "requireRegisteredType", "UnboundTypeError", "PureVirtualError", "init_embind", "throwUnboundTypeError", "ensureOverloadTable", "exposePublicSymbol", "replacePublicSymbol", "extendError", "createNamedFunction", "embindRepr", "registeredInstances", "getBasestPointer", "getInheritedInstance", "getInheritedInstanceCount", "getLiveInheritedInstances", "registeredPointers", "registerType", "getShiftFromSize", "integerReadValueFromPointer", "floatReadValueFromPointer", "simpleReadValueFromPointer", "runDestructors", "craftInvokerFunction", "embind__requireFunction", "genericPointerToWireType", "constNoSmartPtrRawPointerToWireType", "nonConstNoSmartPtrRawPointerToWireType", "init_RegisteredPointer", "RegisteredPointer", "RegisteredPointer_getPointee", "RegisteredPointer_destructor", "RegisteredPointer_deleteObject", "RegisteredPointer_fromWireType", "runDestructor", "releaseClassHandle", "finalizationRegistry", "detachFinalizer_deps", "detachFinalizer", "attachFinalizer", "makeClassHandle", "init_ClassHandle", "ClassHandle", "ClassHandle_isAliasOf", "throwInstanceAlreadyDeleted", "ClassHandle_clone", "ClassHandle_delete", "deletionQueue", "ClassHandle_isDeleted", "ClassHandle_deleteLater", "flushPendingDeletes", "delayFunction", "setDelayFunction", "RegisteredClass", "shallowCopyInternalPointer", "downcastPointer", "upcastPointer", "char_0", "char_9", "makeLegalFunctionName", "emval_handles", "emval_symbols", "init_emval", "count_emval_handles", "Emval", "emval_newers", "emval_methodCallers", "emval_registeredMethods", "IDBFS"];
      Bs.forEach(Ge);
      var Ws;
      ve = function e2() {
        Ws || Us(), Ws || (ve = e2);
      };
      function qs() {
        G(!D), tl(), ae();
      }
      function Us() {
        if (Ce > 0) return;
        if (D || qs(), D) {
          C(y), _e(), startWorker(y);
          return;
        }
        if (pe(), Ce > 0) return;
        function e2() {
          Ws || (Ws = true, y.calledRun = true, !V && (_e(), C(y), y.onRuntimeInitialized && y.onRuntimeInitialized(), G(!y._main, 'compiled without a main, but one is present. if you added it from JS, use Module["onRuntimeInitialized"]'), fe()));
        }
        y.setStatus ? (y.setStatus("Running..."), setTimeout(function() {
          setTimeout(function() {
            y.setStatus("");
          }, 1), e2();
        }, 1)) : e2(), ie();
      }
      function Vs() {
        var e2 = A, t3 = F, n2 = false;
        A = F = function(t4) {
          n2 = true;
        };
        try {
          Fi(0), ["stdout", "stderr"].forEach(function(e3) {
            var t4 = zt.analyzePath("/dev/" + e3);
            if (t4) {
              var r2 = t4.object, o2 = r2.rdev, a3 = $t.ttys[o2];
              a3 && a3.output && a3.output.length && (n2 = true);
            }
          });
        } catch (e3) {
        }
        A = e2, F = t3, n2 && dn("stdio streams had content in them that was not flushed. you should set EXIT_RUNTIME to 1 (see the Emscripten FAQ), or make sure to emit a newline when you printf etc.");
      }
      if (y.preInit) for (typeof y.preInit == "function" && (y.preInit = [y.preInit]); y.preInit.length > 0; ) y.preInit.pop()();
      return Us(), a2.ready;
    };
  })();
  typeof l == "object" && typeof i == "object" ? i.exports = d : typeof define == "function" && define.amd && define([], function() {
    return d;
  });
}), 34);
