"""Optional Mesa/EGL GLES2 shader compile/link check for a smoke-test shader dump."""
import ctypes as C, os, json, sys
os.environ.setdefault('EGL_PLATFORM','surfaceless')
egl=C.CDLL('libEGL.so.1'); gl=C.CDLL('libGLESv2.so.2')
I=C.c_int; U=C.c_uint; P=C.c_void_p
def fn(lib,name,ret,args):
    f=getattr(lib,name);f.restype=ret;f.argtypes=args;return f
get=fn(egl,'eglGetDisplay',P,[P]);init=fn(egl,'eglInitialize',U,[P,C.POINTER(I),C.POINTER(I)]);bind=fn(egl,'eglBindAPI',U,[U]);choose=fn(egl,'eglChooseConfig',U,[P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I)]);create=fn(egl,'eglCreateContext',P,[P,P,P,C.POINTER(I)]);surface=fn(egl,'eglCreatePbufferSurface',P,[P,P,C.POINTER(I)]);current=fn(egl,'eglMakeCurrent',U,[P,P,P,P])
d=get(None);a=I();b=I();assert init(d,C.byref(a),C.byref(b));assert bind(0x30A0)
attrs=(I*13)(0x3033,1,0x3040,4,0x3024,8,0x3023,8,0x3022,8,0x3025,16,0x3038)
cfg=P();n=I();assert choose(d,attrs,C.byref(cfg),1,C.byref(n)) and n.value
surf=surface(d,cfg,(I*5)(0x3057,64,0x3056,64,0x3038));ctx=create(d,cfg,None,(I*3)(0x3098,2,0x3038));assert ctx and surf and current(d,surf,surf,ctx)
cs=fn(gl,'glCreateShader',U,[U]);src=fn(gl,'glShaderSource',None,[U,I,C.POINTER(C.c_char_p),C.POINTER(I)]);compile=fn(gl,'glCompileShader',None,[U]);status=fn(gl,'glGetShaderiv',None,[U,U,C.POINTER(I)]);log=fn(gl,'glGetShaderInfoLog',None,[U,I,C.POINTER(I),P]);cp=fn(gl,'glCreateProgram',U,[]);attach=fn(gl,'glAttachShader',None,[U,U]);link=fn(gl,'glLinkProgram',None,[U]);ps=fn(gl,'glGetProgramiv',None,[U,U,C.POINTER(I)]);pl=fn(gl,'glGetProgramInfoLog',None,[U,I,C.POINTER(I),P])
for i,p in enumerate(json.load(open(sys.argv[1]))):
    pr=cp()
    for j,shader in enumerate(p):
        st=cs(0x8b31 if j==0 else 0x8b30);blob=C.c_char_p(shader['source'].encode());src(st,1,C.byref(blob),None);compile(st);ok=I();status(st,0x8b81,C.byref(ok));buf=C.create_string_buffer(8192);log(st,8192,None,buf);assert ok.value, (i,j,buf.value.decode());attach(pr,st)
    link(pr);ok=I();ps(pr,0x8b82,C.byref(ok));buf=C.create_string_buffer(8192);pl(pr,8192,None,buf);assert ok.value,(i,buf.value.decode());print('GLES2 program',i,'compiled and linked')
