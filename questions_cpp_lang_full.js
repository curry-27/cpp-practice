// C++ 语言专区补齐题库（60 道：继承与多态 20 题 + 模板与泛型 20 题 + 文件流与异常 15 题 + C++ 专项 VS 找 Bug 5 题）
window.CPP_QUESTIONS_CPP_LANG_FULL = [
  // ==================== 继承与多态专项 (cpp_poly, 20 题) ====================
  {
    id: 'poly_01', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '通过基类引用也能触发运行时多态', filename: 'poly_ref.cpp',
    prompt: '不光基类指针，基类引用一样能实现多态！下面输出什么？',
    code: `#include <iostream>
using namespace std;
class Animal {
public:
    virtual void speak() const { cout << "..."; }
};
class Cat : public Animal {
public:
    void speak() const override { cout << "Meow"; }
};
void call(const Animal& a) { a.speak(); }
int main() {
    Cat c;
    call(c);
    return 0;
}`,
    options: ['Meow', '...', '编译报错', 'Meow...'],
    answer: 0, answerText: 'Meow',
    hint: '参数 const Animal& a 是基类引用（不是值拷贝，不会发生对象切片！），speak 是虚函数。',
    steps: [
      '基类引用 <code>a</code> 绑定到了派生类对象 <code>c</code>，动态绑定调用 <code>Cat::speak()</code>，输出 <code>Meow</code>。'
    ],
    pitfall: '若把形参漏写了 & 变成 void call(Animal a)，就会发生对象切片退化成打印 "..."！'
  },
  {
    id: 'poly_02', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: 'protected 成员：子类可访问，外部不可访问', filename: 'poly_prot.cpp',
    prompt: '下面代码中基类 hp 是 protected 成员，运行结果是什么？',
    code: `#include <iostream>
using namespace std;
class Unit {
protected:
    int hp = 100;
};
class Hero : public Unit {
public:
    void heal(int v) { hp += v; }
    int getHp() const { return hp; }
};
int main() {
    Hero h;
    h.heal(25);
    cout << h.getHp();
    return 0;
}`,
    options: ['125', '100', '编译报错：Hero 不能访问 Unit::hp', '25'],
    answer: 0, answerText: '125',
    hint: 'protected 就是专门留给“自己和派生类内部访问，但对外界隐藏”的权限。',
    steps: [
      '<code>Hero</code> 内部可以合法读写 <code>hp</code>，但在 <code>main</code> 里直接写 <code>h.hp</code> 会编译报错。'
    ],
    pitfall: '记住三种权限边界：private 仅自己，protected 自己+子类，public 谁都能访问。'
  },
  {
    id: 'poly_03', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '派生类初始化列表显式调用基类带参构造', filename: 'poly_base_ctor.cpp',
    prompt: '基类没有无参构造函数时，派生类必须在初始化列表调用基类构造！输出什么？',
    code: `#include <iostream>
using namespace std;
class Base {
public:
    int x;
    Base(int v) : x(v * 2) {}
};
class Sub : public Base {
public:
    int y;
    Sub(int a, int b) : Base(a), y(b) {}
};
int main() {
    Sub s(5, 3);
    cout << s.x << " " << s.y;
    return 0;
}`,
    options: ['10 3', '5 3', '10 6', '编译报错'],
    answer: 0, answerText: '10 3',
    hint: 'Sub(5, 3) 先调用 Base(5) 把 x 设为 10，再把 y 设为 3。',
    steps: [
      '先调 <code>Base(5)</code> 得到 <code>x = 10</code>，再初始化 <code>y = 3</code>，输出 <code>10 3</code>。'
    ],
    pitfall: '不能在派生类初始化列表里直接写 : x(a)，基类成员必须交给基类构造函数 : Base(a) 去初始化！'
  },
  {
    id: 'poly_04', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: '同名隐藏（Name Hiding）：子类同名函数会隐藏基类所有重载', filename: 'poly_hide.cpp',
    prompt: '派生类写了 f(double)，没有写 using Base::f;，main 里调 d.f(10) 会调哪一个？',
    code: `#include <iostream>
using namespace std;
class Base {
public:
    void f(int x) { cout << "Base:" << x; }
};
class Derived : public Base {
public:
    void f(double x) { cout << "Der:" << x; }
};
int main() {
    Derived d;
    d.f(10);
    return 0;
}`,
    options: ['Der:10（派生类同名函数隐藏了基类 f(int)，10 被隐式转成 double！）', 'Base:10（int 精确匹配基类）', '编译报错：二义性', '什么也不输出'],
    answer: 0, answerText: 'Der:10',
    hint: '编译器做名字查找时一旦在 Derived 里找到名为 f 的函数就立刻停下，根本不看 Base！',
    steps: [
      '在 <code>Derived</code> 作用域内找到 <code>f(double)</code> 后停止向外找，<code>Base::f(int)</code> 被<strong>同名隐藏</strong>了。',
      '若想把基类重载一起引入，在 <code>Derived</code> 里补一句 <code>using Base::f;</code> 即可。'
    ],
    pitfall: '这是 C++ 面试高频坑：跨继承层级的同名函数不会自动构成重载，而是发生隐藏！'
  },
  {
    id: 'poly_05', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '多层继承中虚函数只需在最顶层标 virtual', filename: 'poly_chain.cpp',
    prompt: 'A 标了 virtual，B 没写 virtual 但重写了 f，C 又重写了 f，用 B* 指向 C 对象会多态吗？',
    code: `#include <iostream>
using namespace std;
class A { public: virtual void f() { cout << "A"; } };
class B : public A { public: void f() { cout << "B"; } };
class C : public B { public: void f() { cout << "C"; } };
int main() {
    C obj;
    B *p = &obj;
    p->f();
    return 0;
}`,
    options: ['C（虚函数属性沿继承链永久保持）', 'B', 'A', '编译报错'],
    answer: 0, answerText: 'C',
    hint: '基类一旦把某个函数标为 virtual，下面所有子孙类的同签名函数天生都是虚函数！',
    steps: [
      '虚属性自动向下继承，<code>p</code> 实际指向 <code>C</code>，动态分派输出 <code>C</code>。'
    ],
    pitfall: '虽然不写 override 也能生效，但工程中在 B 和 C 上一律加上 override 更安全清晰。'
  },
  {
    id: 'poly_06', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: 'final 关键字禁止类被继承或禁止虚函数再被重写', filename: 'poly_final.cpp',
    prompt: '下面代码中类 B 加了 final 关键字，类 C 试图继承 B 会发生什么？',
    code: `class A { public: virtual void run() {} };
class B final : public A { public: void run() override {} };
// class C : public B {};`,
    options: ['编译报错：不能将标为 final 的类 B 用作基类', '正常运行，final 只限制不能创建 B 对象', '只产生警告', 'C 会自动继承 A 跳过 B'],
    answer: 0, answerText: '编译报错：final 禁止派生类继承 B',
    hint: 'final 写在类名后禁止被继承，写在虚函数后禁止子类继续重写该函数。',
    steps: [
      '<code>final</code> 可让编译器明确知道不会再有子类，既防止误继承又能帮编译器做去虚化优化。'
    ],
    pitfall: 'override 和 final 都写在函数参数括号（和 const）之后。'
  },
  {
    id: 'poly_07', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: '含虚函数的对象会多出一个虚函数表指针 vptr', filename: 'poly_vptr_sz.cpp',
    prompt: '在 64 位 VS 下（指针占 8 字节），空类 A 占 1 字节；那只含一个虚函数的类 B 占多少字节？',
    code: `#include <iostream>
using namespace std;
class A {};
class B {
public:
    virtual void f() {}
};
int main() {
    cout << sizeof(A) << " " << sizeof(B);
    return 0;
}`,
    options: ['1 8', '0 8', '1 1', '1 16'],
    answer: 0, answerText: '1 8',
    hint: '普通成员函数不占对象大小，但只要类里有至少一个虚函数，每个对象头部就会塞入一个 8 字节的 vptr！',
    steps: [
      '空类 <code>A</code> 占位 <code>1</code> 字节；有虚函数的 <code>B</code> 含一个 64 位虚表指针 <code>vptr</code>，占 <code>8</code> 字节。',
      '哪怕 <code>B</code> 里写 100 个虚函数，对象里依然只需要 <strong>1 个</strong> <code>vptr</code>（仍是 8 字节）！'
    ],
    pitfall: '普通成员函数存在代码段，完全不增加 sizeof(对象)；只有虚函数会引入 1 个 vptr 指针！'
  },
  {
    id: 'poly_08', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: '构造函数中调用虚函数【不会】触发派生类多态！', filename: 'poly_ctor_virt.cpp',
    prompt: '基类构造函数里调了虚函数 show()，创建 Derived 对象时会打印 Base 还是 Derived？',
    code: `#include <iostream>
using namespace std;
class Base {
public:
    Base() { show(); }
    virtual void show() { cout << "Base"; }
};
class Derived : public Base {
public:
    void show() override { cout << "Derived"; }
};
int main() {
    Derived d;
    return 0;
}`,
    options: ['Base（构造基类阶段派生类还没造出来，虚表暂时指向 Base）', 'Derived', 'BaseDerived', '编译报错'],
    answer: 0, answerText: 'Base',
    hint: '执行 Base() 时，Derived 的成员变量都还没初始化，如果调 Derived::show() 会访问未初始化数据！',
    steps: [
      'C++ 规定在构造函数和析构函数期间，对象的动态类型就是当前正在构造/析构的这个类本身，所以调用 <code>Base::show()</code>。'
    ],
    pitfall: '《Effective C++》著名条款：绝不要在构造函数和析构函数里调用虚函数！'
  },
  {
    id: 'poly_09', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: '虚函数默认参数是静态绑定的！', filename: 'poly_def_arg.cpp',
    prompt: '基类和派生类给同一虚函数写了不同的默认参数值！用 Base* 调用时输出什么？',
    code: `#include <iostream>
using namespace std;
class Base {
public:
    virtual void show(int x = 10) { cout << "B:" << x; }
};
class Sub : public Base {
public:
    void show(int x = 20) override { cout << "S:" << x; }
};
int main() {
    Sub s;
    Base *p = &s;
    p->show();
    return 0;
}`,
    options: ['S:10（函数体动态绑定到 Sub，但默认参数编译期按指针类型 Base 静态绑定为 10！）', 'S:20', 'B:10', 'B:20'],
    answer: 0, answerText: 'S:10',
    hint: '极其经典的大坑：虚函数动态分派，但默认实参在编译期就写死了！',
    steps: [
      '编译期看到 <code>p</code> 是 <code>Base*</code>，自动把 <code>p->show()</code> 补成 <code>p->show(10)</code>；运行期动态跳转到 <code>Sub::show</code>，输出 <code>S:10</code>！'
    ],
    pitfall: '工程铁律：永远不要在派生类重写虚函数时修改它的默认参数值！'
  },
  {
    id: 'poly_10', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '基类指针数组统一调度多种子类（多态实战）', filename: 'poly_vec.cpp',
    prompt: '把两种不同派生类对象的地址放进 Base* 数组统一遍历求和，输出多少？',
    code: `#include <iostream>
#include <vector>
using namespace std;
class Shape { public: virtual int area() const = 0; virtual ~Shape() = default; };
class Rect : public Shape { int w, h; public: Rect(int a, int b):w(a),h(b){} int area() const override { return w*h; } };
class Sq   : public Shape { int a; public: Sq(int x):a(x){} int area() const override { return a*a; } };
int main() {
    Rect r(2, 5); Sq s(4);
    vector<Shape*> list = { &r, &s };
    int total = 0;
    for (Shape *p : list) total += p->area();
    cout << total;
    return 0;
}`,
    options: ['26', '10', '16', '20'],
    answer: 0, answerText: '26',
    hint: 'Rect 面积 2×5=10，Sq 面积 4×4=16，合起来 26。',
    steps: [
      '通过基类指针数组统一调用 <code>p->area()</code>，分别算出 <code>10</code> 和 <code>16</code>，总和 <code>26</code>。'
    ],
    pitfall: '这就是面向对象多态最核心的价值：新增 Circle 类时，遍历求和的代码一行都不用改！'
  },
  {
    id: 'poly_11', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: 'dynamic_cast 安全向下转型（失败返回 nullptr）', filename: 'poly_dcast.cpp',
    prompt: '基类指针实际指向 Dog，分别用 dynamic_cast 转成 Dog* 和 Cat*，输出什么？',
    code: `#include <iostream>
using namespace std;
class Pet { public: virtual ~Pet() = default; };
class Dog : public Pet {};
class Cat : public Pet {};
int main() {
    Dog d;
    Pet *p = &d;
    cout << (dynamic_cast<Dog*>(p) != nullptr) << " "
         << (dynamic_cast<Cat*>(p) != nullptr);
    return 0;
}`,
    options: ['1 0', '1 1', '0 0', '0 1'],
    answer: 0, answerText: '1 0',
    hint: 'dynamic_cast 在运行时检查真实类型：转成真实类型 Dog* 成功（非空 -> 1），转成不相关的 Cat* 安全返回 nullptr（0）。',
    steps: [
      '<code>dynamic_cast</code> 要求基类至少有一个虚函数（如虚析构），安全检查真实对象类型，避免强转崩溃。'
    ],
    pitfall: '拿不准基类指针到底指向哪个子类时，千万别用 C 风格强转 (Cat*)p，要用 dynamic_cast 并判空！'
  },
  {
    id: 'poly_12', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: '菱形继承与虚继承 virtual public 消除二义性', filename: 'poly_diamond.cpp',
    prompt: 'B 和 C 都用 virtual public 虚继承自 A，D 同时继承 B 和 C，D 对象里有几份 A::x？输出什么？',
    code: `#include <iostream>
using namespace std;
class A { public: int x = 1; };
class B : virtual public A {};
class C : virtual public A {};
class D : public B, public C {};
int main() {
    D d;
    d.B::x = 10;
    cout << d.C::x << " " << d.x;
    return 0;
}`,
    options: ['10 10', '1 10', '编译报错：d.x 不明确', '1 1'],
    answer: 0, answerText: '10 10',
    hint: '虚继承让 B 和 C 在 D 里共享唯一一份基类 A，所以 d.B::x、d.C::x 和 d.x 全是同一个变量！',
    steps: [
      '如果没有写 <code>virtual</code>，<code>D</code> 里会有两份 <code>A</code>，访问 <code>d.x</code> 会直接编译报错二义性；加了虚继承后合并为唯一一份，输出 <code>10 10</code>。'
    ],
    pitfall: '平时自己写项目尽量少用复杂的多重继承，优先用“组合”或“单继承 + 纯虚接口”。'
  },
  {
    id: 'poly_13', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '虚析构函数保证 delete 基类指针时完整析构子类', filename: 'poly_vdtor.cpp',
    prompt: '基类析构加了 virtual，通过 Base* delete 派生类对象时输出顺序是？',
    code: `#include <iostream>
using namespace std;
class Base { public: virtual ~Base() { cout << "B"; } };
class Sub : public Base { public: ~Sub() override { cout << "S"; } };
int main() {
    Base *p = new Sub();
    delete p;
    return 0;
}`,
    options: ['SB', 'BS', 'B', 'S'],
    answer: 0, answerText: 'SB',
    hint: '析构顺序永远先子后父：先执行 ~Sub() 打 S，再自动执行 ~Base() 打 B。',
    steps: [
      '因 <code>~Base()</code> 是虚析构，<code>delete p</code> 先动态调用 <code>~Sub()</code>，再调用 <code>~Base()</code>，输出 <code>SB</code>。'
    ],
    pitfall: '没有虚析构时只会打出 B，派生类里 new 出来的资源全都会内存泄漏！'
  },
  {
    id: 'poly_14', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '派生类内部显式调用基类被重写的同名版本 Base::f()', filename: 'poly_super.cpp',
    prompt: '派生类重写后又通过 Base::score() 复用基类计算，输出多少？',
    code: `#include <iostream>
using namespace std;
class Base { public: virtual int score() const { return 80; } };
class Bonus : public Base {
public:
    int score() const override { return Base::score() + 15; }
};
int main() {
    Bonus b;
    Base *p = &b;
    cout << p->score();
    return 0;
}`,
    options: ['95', '80', '15', '无限递归栈溢出'],
    answer: 0, answerText: '95',
    hint: 'Base::score() 加了作用域限定符，会绕开多态直接调基类版本，不会递归死循环！',
    steps: [
      '<code>Base::score()</code> 返回 <code>80</code>，加 <code>15</code> 返回 <code>95</code>。'
    ],
    pitfall: '如果在重写函数里忘了写 Base:: 直接写 score() + 15，就会自己调自己瞬间栈溢出！'
  },
  {
    id: 'poly_15', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: 'public / protected / private 三种继承方式对基类 public 成员的影响', filename: 'poly_inh_mode.cpp',
    prompt: '如果 class Sub : private Base {}（私有继承），基类原来的 public 函数在 Sub 的外部还能直接调用吗？',
    code: `class Base { public: void ping() {} };
class Sub : private Base {};
// main 中写 Sub s; s.ping();`,
    options: ['不能，编译报错（private 继承把基类 public/protected 成员在子类里全降级成了 private）', '可以，基类的 public 永远是 public', '只有虚函数能调用', '运行时崩溃'],
    answer: 0, answerText: '不能，private 继承将基类成员对外隐藏为 private',
    hint: '继承方式就像“天花板上限”：private 继承把天花板压到 private，外部全部不可见。',
    steps: [
      '日常面向对象“是一个（is-a）”关系 99% 都用 <code>public</code> 继承；记住 <code>class Sub : Base</code> 没写修饰符时默认是 <code>private</code> 继承！'
    ],
    pitfall: '用 class 写继承千万别忘写 public（class Dog : public Animal）！'
  },
  {
    id: 'poly_16', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: '在基类成员函数内部通过 this 调用虚函数也会多态！', filename: 'poly_template_method.cpp',
    prompt: '基类的 run() 不是虚函数，但 run() 里面调用了虚函数 step()！输出什么？',
    code: `#include <iostream>
using namespace std;
class Job {
public:
    void run() { cout << "["; step(); cout << "]"; }
    virtual void step() { cout << "Base"; }
};
class MyJob : public Job {
public:
    void step() override { cout << "Custom"; }
};
int main() {
    MyJob j;
    j.run();
    return 0;
}`,
    options: ['[Custom]', '[Base]', '[BaseCustom]', 'Custom'],
    answer: 0, answerText: '[Custom]',
    hint: '在 run() 内部调用 step() 等价于 this->step()，而此时 this 指向的就是 MyJob 对象！',
    steps: [
      '这就是经典设计模式“模板方法模式”：基类定好骨架流程 <code>run()</code>，具体步骤 <code>step()</code> 靠虚函数动态落到子类，输出 <code>[Custom]</code>。'
    ],
    pitfall: '成员函数内部隐藏的 this 指针同样支持动态绑定！'
  },
  {
    id: 'poly_17', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '静态成员函数和构造函数不能声明为 virtual', filename: 'poly_no_virt.cpp',
    prompt: '下面哪类函数在 C++ 中【可以】声明为 virtual 虚函数？',
    code: `// A: 构造函数   B: static 成员函数   C: 析构函数   D: 全局普通函数`,
    options: ['C：析构函数（且多态基类强烈建议声明为 virtual）', 'A：构造函数', 'B：static 成员函数', 'D：全局普通函数'],
    answer: 0, answerText: 'C：析构函数',
    hint: '虚函数依赖对象的 this 与 vptr；构造时对象还没建好、static 函数和全局函数没有 this，所以都不能是 virtual！',
    steps: [
      '只有非静态成员函数（含析构函数）可以是虚函数。'
    ],
    pitfall: '考研和面试常考“为什么构造函数不能是虚函数”：因为虚表指针 vptr 是在构造函数执行时才初始化设好的！'
  },
  {
    id: 'poly_18', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '提高',
    sub: '多重继承下多个基类的构造顺序按继承列表顺序执行', filename: 'poly_multi_order.cpp',
    prompt: 'class C : public B, public A，即使初始化列表写了 : A(), B()，谁先构造？',
    code: `#include <iostream>
using namespace std;
class A { public: A() { cout << "A"; } };
class B { public: B() { cout << "B"; } };
class C : public B, public A {
public:
    C() : A(), B() { cout << "C"; }
};
int main() {
    C c;
    return 0;
}`,
    options: ['BAC', 'ABC', 'CAB', 'BCA'],
    answer: 0, answerText: 'BAC',
    hint: '和成员变量一样，基类构造顺序只看 class 头部声明的继承顺序（先 B 后 A），不看初始化列表顺序！',
    steps: [
      '类头写了 <code>public B, public A</code>，所以先构造 <code>B</code>，再构造 <code>A</code>，最后执行 <code>C()</code>，输出 <code>BAC</code>。'
    ],
    pitfall: '初始化列表顺序永远不要和声明顺序反着写，避免看代码时产生错觉！'
  },
  {
    id: 'poly_19', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: '纯虚函数也可以有默认实现体（但类仍是抽象类）', filename: 'poly_pure_impl.cpp',
    prompt: '子类调用抽象基类接口后，下面代码输出什么？',
    code: `#include <iostream>
using namespace std;
class Logger {
public:
    virtual void log() const = 0;
};
void Logger::log() const { cout << "LOG:"; }
class FileLogger : public Logger {
public:
    void log() const override { Logger::log(); cout << "FILE"; }
};
int main() {
    FileLogger fl;
    fl.log();
    return 0;
}`,
    options: ['LOG:FILE', '编译报错：纯虚函数绝对不能写函数体', 'FILE', 'LOG:'],
    answer: 0, answerText: 'LOG:FILE',
    hint: 'C++ 允许在类外给纯虚函数提供公共默认实现，供子类显式 Base::log() 复用，同时依然强制子类必须 override！',
    steps: [
      '<code>FileLogger::log()</code> 先显式复用 <code>Logger::log()</code> 打印 <code>LOG:</code>，再打印 <code>FILE</code>。'
    ],
    pitfall: '纯虚析构函数（virtual ~Base() = 0;）更是【必须】在类外提供空实现 Base::~Base() {}，否则链接报错 LNK2019！'
  },
  {
    id: 'poly_20', lang: 'cpp', cat: 'cpp_poly', type: 'output', diff: '基础',
    sub: 'using Base::Base 继承基类构造函数（C++11）', filename: 'poly_using_ctor.cpp',
    prompt: '子类用 using Base::Base; 直接复用基类构造函数，输出什么？',
    code: `#include <iostream>
using namespace std;
class Base {
public:
    int v;
    Base(int x) : v(x + 1) {}
};
class Child : public Base {
public:
    using Base::Base;
};
int main() {
    Child c(9);
    cout << c.v;
    return 0;
}`,
    options: ['10', '9', '编译报错：Child 没有带参构造', '0'],
    answer: 0, answerText: '10',
    hint: 'C++11 支持用 using Base::Base; 一行把基类的构造函数继承过来，省掉转发样板代码！',
    steps: [
      '<code>Child c(9)</code> 直接调用继承来的 <code>Base(9)</code>，算出 <code>v = 10</code>。'
    ],
    pitfall: '子类没有新增需要特别传参的成员时，using Base::Base; 非常干净好用。'
  },

  // ==================== 模板与泛型专项 (cpp_template, 20 题) ====================
  {
    id: 'tpl_01', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '函数模板自动类型推导', filename: 'tpl_func.cpp',
    prompt: '用同一份函数模板分别计算 int 和 double，输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T>
T add2(T a, T b) { return a + b; }
int main() {
    cout << add2(3, 4) << " " << add2(1.5, 2.0);
    return 0;
}`,
    options: ['7 3.5', '7 3', '编译报错', '7 3.50'],
    answer: 0, answerText: '7 3.5',
    hint: '编译器分别实例化出 add2<int> 和 add2<double> 两份函数。',
    steps: [
      '第一次推导 <code>T = int</code> 得 <code>7</code>，第二次推导 <code>T = double</code> 得 <code>3.5</code>。'
    ],
    pitfall: '模板中 typename T 和 class T 在这里含义完全等价，现代 C++ 更推荐写 typename T。'
  },
  {
    id: 'tpl_02', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '函数模板不自动做混合类型隐式转换，需显式指定 <T>', filename: 'tpl_explicit.cpp',
    prompt: '如果直接调用 myMax(3, 4.5) 会报错，显式写 myMax<double>(3, 4.5) 输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T>
T myMax(T a, T b) { return a > b ? a : b; }
int main() {
    cout << myMax<double>(3, 4.5);
    return 0;
}`,
    options: ['4.5', '4', '3', '编译报错'],
    answer: 0, answerText: '4.5',
    hint: '显式指定 <double> 后，3 会正常隐式转成 3.0 与 4.5 比较。',
    steps: [
      '不写 <code>&lt;double&gt;</code> 时编译器对 <code>T</code> 推导出 <code>int</code> 和 <code>double</code> 两个矛盾类型直接报错；显式指定后正常输出 <code>4.5</code>。'
    ],
    pitfall: '用 std::max(a, b) 遇到 int 和 size_t 混传报错时，直接写 std::max<long long>(a, b) 一秒解决！'
  },
  {
    id: 'tpl_03', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '普通函数与函数模板同时存在时的重载优先级', filename: 'tpl_priority.cpp',
    prompt: '存在完全匹配的普通函数和函数模板，调用 f(10) 和 f<>(10) 分别走哪一个？',
    code: `#include <iostream>
using namespace std;
void f(int x) { cout << "Normal "; }
template <typename T>
void f(T x) { cout << "Tpl "; }
int main() {
    f(10);
    f<>(10);
    return 0;
}`,
    options: ['Normal Tpl ', 'Tpl Tpl ', 'Normal Normal ', '编译报错：重载冲突'],
    answer: 0, answerText: 'Normal Tpl ',
    hint: '完全匹配时普通函数优先；加上空尖括号 f<>(10) 表示强制调用函数模板！',
    steps: [
      '<code>f(10)</code> 优先匹配普通函数 <code>f(int)</code> 打印 <code>Normal </code>。',
      '<code>f&lt;&gt;(10)</code> 显式指明要走模板版本，打印 <code>Tpl </code>。'
    ],
    pitfall: '同样参数下，非模板普通函数优先级 > 特化模板 > 通用主模板。'
  },
  {
    id: 'tpl_04', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '类模板实例化必须显式给出类型参数（C++17 前）', filename: 'tpl_class.cpp',
    prompt: '使用自定义类模板 Box<T> 分别装 int 和 string，输出什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
template <typename T>
class Box {
    T val;
public:
    Box(T v) : val(v) {}
    T get() const { return val; }
};
int main() {
    Box<int> b1(42);
    Box<string> b2("VS");
    cout << b1.get() << "-" << b2.get();
    return 0;
}`,
    options: ['42-VS', '42-42', '编译报错', 'VS-42'],
    answer: 0, answerText: '42-VS',
    hint: 'Box<int> 和 Box<string> 会被编译器实例化成两个完全独立的类！',
    steps: [
      '<code>b1.get()</code> 返回 <code>42</code>，<code>b2.get()</code> 返回 <code>"VS"</code>，输出 <code>42-VS</code>。'
    ],
    pitfall: 'STL 里的 vector<int>、pair<string, int> 全都是用这种类模板写出来的！'
  },
  {
    id: 'tpl_05', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '类模板的不同实例化拥有各自独立的 static 成员', filename: 'tpl_static.cpp',
    prompt: 'Box<int> 和 Box<double> 共享同一个 static int cnt 吗？输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T>
struct Counter {
    static int cnt;
    Counter() { cnt++; }
};
template <typename T>
int Counter<T>::cnt = 0;
int main() {
    Counter<int> a, b;
    Counter<double> c;
    cout << Counter<int>::cnt << " " << Counter<double>::cnt;
    return 0;
}`,
    options: ['2 1', '3 3', '2 2', '1 1'],
    answer: 0, answerText: '2 1',
    hint: 'Counter<int> 和 Counter<double> 是两个不同的类，各自有一份独立的 cnt！',
    steps: [
      '<code>Counter&lt;int&gt;</code> 构造了 2 个对象故 <code>cnt=2</code>；<code>Counter&lt;double&gt;</code> 构造了 1 个故 <code>cnt=1</code>。'
    ],
    pitfall: '模板本身不是类，实例化出来的每一个模板类才是真正独立的类。'
  },
  {
    id: 'tpl_06', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '非类型模板参数（如编译期固定长度 int N）', filename: 'tpl_nontype.cpp',
    prompt: '模板参数里不仅能传类型，还能传编译期整数 N！下面输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T, int N>
struct FixedArr {
    T data[N];
    int size() const { return N; }
};
int main() {
    FixedArr<int, 5> a;
    cout << a.size() << " " << sizeof(a.data);
    return 0;
}`,
    options: ['5 20', '5 5', '5 4', '编译报错'],
    answer: 0, answerText: '5 20',
    hint: 'N=5 直接作为数组长度，5 个 int 共 20 字节——这就是 std::array<int, 5> 的原理！',
    steps: [
      '<code>a.size() == 5</code>，<code>sizeof(int[5]) = 20</code>，输出 <code>5 20</code>。'
    ],
    pitfall: '非类型模板参数 N 必须是编译期常量（如字面量 5 或 constexpr），不能传运行时变量！'
  },
  {
    id: 'tpl_07', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '模板参数默认值（如默认 T = int）', filename: 'tpl_default.cpp',
    prompt: '类模板给了默认类型参数 T = int，使用时写 Holder<> 输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T = int>
struct Holder {
    T v{};
};
int main() {
    Holder<> a;
    Holder<double> b{2.5};
    cout << sizeof(a.v) << " " << b.v;
    return 0;
}`,
    options: ['4 2.5', '8 2.5', '编译报错', '0 2.5'],
    answer: 0, answerText: '4 2.5',
    hint: 'Holder<> 使用默认类型 int（4 字节），b 使用 double。',
    steps: [
      '就像 <code>priority_queue&lt;int&gt;</code> 默认帮你填了 <code>vector&lt;int&gt;</code> 和 <code>less&lt;int&gt;</code> 一样，<code>Holder&lt;&gt;</code> 默认用 <code>int</code>。'
    ],
    pitfall: '模板默认参数同样必须从右往左连续设置。'
  },
  {
    id: 'tpl_08', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: '模板全特化为特定类型定制逻辑', filename: 'tpl_spec.cpp',
    prompt: '为 bool 类型写了全特化版本，下面分别调用 TypeName<int> 和 TypeName<bool> 输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T>
struct Tag { static const char* name() { return "other"; } };
template <>
struct Tag<bool> { static const char* name() { return "bool"; } };
int main() {
    cout << Tag<int>::name() << " " << Tag<bool>::name();
    return 0;
}`,
    options: ['other bool', 'other other', 'bool bool', '编译报错'],
    answer: 0, answerText: 'other bool',
    hint: 'int 走通用主模板返回 other，bool 精确命中 template<> 全特化版本返回 bool！',
    steps: [
      '模板全特化以 <code>template &lt;&gt;</code> 开头，用来给个别特殊类型（如 <code>bool</code>、指针、<code>const char*</code>）走专门逻辑。'
    ],
    pitfall: '特化版本必须放在通用主模板声明的后面。'
  },
  {
    id: 'tpl_09', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: '类模板偏特化专门匹配指针类型 T*', filename: 'tpl_partial.cpp',
    prompt: '为所有指针类型写了偏特化 IsPtr<T*>，输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T> struct IsPtr { static const int val = 0; };
template <typename T> struct IsPtr<T*> { static const int val = 1; };
int main() {
    cout << IsPtr<int>::val << " " << IsPtr<int*>::val;
    return 0;
}`,
    options: ['0 1', '0 0', '1 1', '编译报错'],
    answer: 0, answerText: '0 1',
    hint: 'int 匹配主模板 val=0；int* 精准匹配指针偏特化 T*（T=int）val=1！',
    steps: [
      '这就是标准库 <code>&lt;type_traits&gt;</code> 中 <code>std::is_pointer_v&lt;T&gt;</code> 的底层实现原理！'
    ],
    pitfall: '注意：类模板支持偏特化，函数模板不支持偏特化（函数模板用重载或全特化实现）。'
  },
  {
    id: 'tpl_10', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '为什么模板声明和实现通常必须都写在 .h 头文件里？', filename: 'tpl_in_header.h',
    prompt: '把模板函数的声明放 foo.h、实现放 foo.cpp，在 main.cpp 调用 foo(5) 时 VS 往往报 LNK2019！根本原因是？',
    code: `// foo.h:   template<typename T> T twice(T x);
// foo.cpp: template<typename T> T twice(T x) { return x * 2; }
// main.cpp: #include "foo.h"; twice(5); // LNK2019!`,
    options: ['模板在调用处才按具体类型实例化生成机器码，编译 foo.cpp 时不知道 main 会用 int，所以没生成 twice<int>', '模板文件不能包含 return 语句', 'VS 不支持多文件中使用模板', '头文件里不能写 template 关键字'],
    answer: 0, answerText: '编译 foo.cpp 时未见到 twice<int> 调用，没实例化代码导致 LNK2019',
    hint: '每个 .cpp 是独立编译的！编译 foo.cpp 时没人调 twice(int)，所以 foo.obj 里根本没有 twice<int>！',
    steps: [
      '模板只是“代码图纸”，调用点必须看到完整图纸才能当场造出 <code>twice&lt;int&gt;</code>。',
      '因此工程通用做法：<strong>模板声明与实现全部写在头文件（.h / .hpp）里</strong>，且不会像普通函数那样引发 LNK2005！'
    ],
    pitfall: '牢记区分：普通函数“声明放 .h，实现放 .cpp”；模板函数/模板类“声明和实现一起放 .h”！'
  },
  {
    id: 'tpl_11', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '多类型模板参数与 auto 自动推导返回类型', filename: 'tpl_multi_auto.cpp',
    prompt: 'C++14 起函数模板返回类型可以直接写 auto，下面输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T, typename U>
auto mixAdd(T a, U b) { return a + b; }
int main() {
    cout << mixAdd(2, 3.5);
    return 0;
}`,
    options: ['5.5', '5', '编译报错：T 和 U 不能相加', '6'],
    answer: 0, answerText: '5.5',
    hint: 'T=int, U=double，2 + 3.5 自动推导出返回类型 double，结果 5.5。',
    steps: [
      '用两个独立模板参数 <code>T, U</code> 配合 <code>auto</code> 返回值，即可优雅支持不同类型混合运算。'
    ],
    pitfall: '函数体内若有多个 return 分支，必须返回完全一致的类型，否则 auto 推导会报错。'
  },
  {
    id: 'tpl_12', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '通用打印任意容器的模板函数', filename: 'tpl_print_vec.cpp',
    prompt: '用模板写一个万能容器求和函数 sumAll，运行输出什么？',
    code: `#include <iostream>
#include <vector>
#include <set>
using namespace std;
template <typename Container>
int sumAll(const Container& c) {
    int s = 0;
    for (const auto& x : c) s += x;
    return s;
}
int main() {
    vector<int> v = {1, 2, 3};
    set<int> st = {4, 5, 4};
    cout << sumAll(v) << " " << sumAll(st);
    return 0;
}`,
    options: ['6 9', '6 13', '3 2', '编译报错'],
    answer: 0, answerText: '6 9',
    hint: 'vector 和 set 都支持范围 for！set 去重后只剩 {4, 5}，和为 9。',
    steps: [
      '<code>sumAll(v) = 1+2+3 = 6</code>；<code>set</code> 去重后为 <code>{4, 5}</code>，<code>sumAll(st) = 9</code>。'
    ],
    pitfall: '这就是泛型编程的威力：只要容器支持 begin()/end()，一份模板就能通吃 vector、set、list、array！'
  },
  {
    id: 'tpl_13', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: '模板实现通用 swap 函数', filename: 'tpl_swap.cpp',
    prompt: '手写泛型 mySwap 分别交换 int 和 char，输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T>
void mySwap(T& a, T& b) {
    T tmp = a; a = b; b = tmp;
}
int main() {
    int x = 1, y = 9;
    char c1 = 'A', c2 = 'Z';
    mySwap(x, y); mySwap(c1, c2);
    cout << x << c1;
    return 0;
}`,
    options: ['9Z', '1A', '9A', '1Z'],
    answer: 0, answerText: '9Z',
    hint: '注意形参是引用 T&，真正交换了外部变量 x 和 c1。',
    steps: [
      '交换后 <code>x = 9</code>、<code>c1 = \'Z\'</code>，输出 <code>9Z</code>。'
    ],
    pitfall: '泛型传参如果不修改实参写 const T&（免去拷贝大对象），要修改则写 T&。'
  },
  {
    id: 'tpl_14', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: 'C++17 类模板参数推导（CTAD）', filename: 'tpl_ctad.cpp',
    prompt: '在 C++17 下，下面省略 <int, double> 的 pair 和 vector 写法合法吗？输出什么？',
    code: `#include <iostream>
#include <utility>
#include <vector>
using namespace std;
int main() {
    pair p(10, 2.5);
    vector v = {1, 2, 3, 4};
    cout << p.first << " " << v.size();
    return 0;
}`,
    options: ['10 4', '编译报错：必须写明 pair<int,double>', '10 2', '2.5 4'],
    answer: 0, answerText: '10 4',
    hint: 'C++17 支持类模板参数自动推导（CTAD），能直接从构造实参推断出类型！',
    steps: [
      '<code>pair p(10, 2.5)</code> 自动推导为 <code>pair&lt;int, double&gt;</code>，<code>vector v</code> 推导为 <code>vector&lt;int&gt;</code>，输出 <code>10 4</code>。'
    ],
    pitfall: '如果 Visual Studio 报这类写法错，去“项目属性 -> C/C++ -> 语言 -> C++ 语言标准”选 ISO C++17 或 C++20 即可！'
  },
  {
    id: 'tpl_15', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: '类模板成员函数在类外定义时的语法', filename: 'tpl_out_def.cpp',
    prompt: '在类外定义模板类 Pair<T> 的成员函数 sum()，下面输出什么？',
    code: `#include <iostream>
using namespace std;
template <typename T>
class Pair {
    T a, b;
public:
    Pair(T x, T y) : a(x), b(y) {}
    T sum() const;
};
template <typename T>
T Pair<T>::sum() const { return a + b; }
int main() {
    Pair<int> p(7, 8);
    cout << p.sum();
    return 0;
}`,
    options: ['15', '78', '编译报错：作用域应写 Pair::sum', '0'],
    answer: 0, answerText: '15',
    hint: '类外定义类模板成员函数时，必须重新写 template <typename T> 且作用域必须带 <T>（Pair<T>::）！',
    steps: [
      '<code>Pair&lt;T&gt;::sum()</code> 计算 <code>7 + 8 = 15</code>。'
    ],
    pitfall: '忘了在作用域里加 <T>（误写成 Pair::sum）是写类模板最容易犯的语法错误。'
  },
  {
    id: 'tpl_16', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: 'std::function 统一包装普通函数与 Lambda', filename: 'tpl_stdfunc.cpp',
    prompt: 'C++ 用 std::function 替代传统 C 函数指针，可同时接收普通函数和带捕获的 Lambda！输出什么？',
    code: `#include <iostream>
#include <functional>
using namespace std;
int add1(int x) { return x + 1; }
int main() {
    int k = 10;
    function<int(int)> f = add1;
    int a = f(5);
    f = [k](int x) { return x + k; };
    int b = f(5);
    cout << a << " " << b;
    return 0;
}`,
    options: ['6 15', '6 6', '15 15', '编译报错'],
    answer: 0, answerText: '6 15',
    hint: '第一次 f 是 add1(5)=6；第二次换成捕获了 k=10 的 lambda，返回 5+10=15。',
    steps: [
      '传统 C 函数指针无法接收带捕获 <code>[k]</code> 的 Lambda，而 <code>std::function&lt;int(int)&gt;</code> 可以无缝统一保存。'
    ],
    pitfall: '使用 std::function 记得 #include <functional>。'
  },
  {
    id: 'tpl_17', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: '依赖类型前需要写 typename 告知编译器它是类型', filename: 'tpl_typename.cpp',
    prompt: '下面模板函数访问容器内部类型 Container::value_type，为什么前面要加 typename？输出什么？',
    code: `#include <iostream>
#include <vector>
using namespace std;
template <typename C>
typename C::value_type firstOf(const C& c) {
    return c[0];
}
int main() {
    vector<int> v = {42, 99};
    cout << firstOf(v);
    return 0;
}`,
    options: ['42（typename 告诉编译器 C::value_type 是类型名而不是静态变量）', '99', '编译报错', '0'],
    answer: 0, answerText: '42',
    hint: '在没实例化之前，编译器分不清 C::xxx 是静态成员变量还是嵌套类型，加上 typename 消除歧义！',
    steps: [
      '返回 <code>v[0] = 42</code>。'
    ],
    pitfall: '写模板遇到编译器报“依赖名称不是类型”时，在它前面加上 typename 关键字就对了！'
  },
  {
    id: 'tpl_18', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '提高',
    sub: '可变参数模板折叠表达式（C++17）一行求任意个数和', filename: 'tpl_fold.cpp',
    prompt: '利用 C++17 折叠表达式 (args + ...) 求任意多个参数之和，输出多少？',
    code: `#include <iostream>
using namespace std;
template <typename... Args>
auto sumAll(Args... args) {
    return (args + ...);
}
int main() {
    cout << sumAll(1, 2, 3, 4, 5);
    return 0;
}`,
    options: ['15', '5', '1', '编译报错'],
    answer: 0, answerText: '15',
    hint: '(args + ...) 在编译期自动展开成 (1 + (2 + (3 + (4 + 5))))！',
    steps: [
      '展开求值 <code>1 + 2 + 3 + 4 + 5 = 15</code>。'
    ],
    pitfall: '注意可变参数包不能为空时用 (args + ...)，若允许传 0 个参数可写 (args + ... + 0)。'
  },
  {
    id: 'tpl_19', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: 'using 模板别名（比 typedef 更强大）', filename: 'tpl_using_alias.cpp',
    prompt: '用 using 给 vector<T> 定义模板别名 Vec<T>，输出什么？',
    code: `#include <iostream>
#include <vector>
using namespace std;
template <typename T>
using Vec = vector<T>;
int main() {
    Vec<int> v = {10, 20, 30};
    cout << v.size() << " " << v[1];
    return 0;
}`,
    options: ['3 20', '3 10', '2 20', '编译报错'],
    answer: 0, answerText: '3 20',
    hint: 'typedef 不能直接带模板参数，但 C++11 的 using 可以定义模板别名！',
    steps: [
      '<code>Vec&lt;int&gt;</code> 完全等价于 <code>vector&lt;int&gt;</code>，输出 <code>3 20</code>。'
    ],
    pitfall: '写 C++ 统一用 using 起别名，既直观又能支持模板！'
  },
  {
    id: 'tpl_20', lang: 'cpp', cat: 'cpp_template', type: 'output', diff: '基础',
    sub: '模板按需实例化（未调用的成员函数不会检查编译）', filename: 'tpl_lazy.cpp',
    prompt: '模板类里有个 print()，如果 main 里只创建了对象但从未调用 print()，会发生什么？',
    code: `#include <iostream>
using namespace std;
template <typename T>
struct Wrap {
    T val;
    void inc() { val += 1; }
};
struct Empty {};
int main() {
    Wrap<Empty> w;
    cout << "OK";
    return 0;
}`,
    options: ['正常编译运行输出 OK（未调用的模板成员函数 inc() 不会被实例化）', '编译报错：Empty 不能做 += 1', '运行期崩溃', '不输出任何内容'],
    answer: 0, answerText: 'OK',
    hint: 'C++ 类模板的成员函数采用“按需惰性实例化”——只要你没调 w.inc()，编译器就不实例化它！',
    steps: [
      '<code>main</code> 没有调用 <code>w.inc()</code>，因此 <code>Empty += 1</code> 不会触发编译错误，顺利输出 <code>OK</code>。'
    ],
    pitfall: '一旦你调了 w.inc()，编译器才会真正实例化并报 Empty 没有 operator+=。'
  },

  // ==================== C++ 文件流、stringstream 与异常 (cpp_io_exc, 15 题) ====================
  {
    id: 'ioe_01', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'istringstream 按空格切分一整行单词与数字', filename: 'cpp_iss.cpp',
    prompt: '刷题神器 istringstream！从一行字符串中提取所有整数求和，输出多少？',
    code: `#include <iostream>
#include <sstream>
#include <string>
using namespace std;
int main() {
    string line = "10 25 15";
    istringstream iss(line);
    int x, sum = 0;
    while (iss >> x) sum += x;
    cout << sum;
    return 0;
}`,
    options: ['50', '10', '35', '0'],
    answer: 0, answerText: '50',
    hint: '把字符串装进 istringstream 后，就能像用 cin >> x 一样循环往外读数字和单词！',
    steps: [
      '依次读出 <code>10, 25, 15</code>，累加得 <code>50</code>。'
    ],
    pitfall: 'PTA 遇到“每行有不确定个数的数字/单词”，用 getline 读整行再丢进 istringstream 是最省心的做法！'
  },
  {
    id: 'ioe_02', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'getline 配合 istringstream 按逗号拆分 CSV 字符串', filename: 'cpp_csv.cpp',
    prompt: '给 getline 传入第三个参数分隔符 \',\' 拆分 CSV 文本，输出什么？',
    code: `#include <iostream>
#include <sstream>
#include <string>
#include <vector>
using namespace std;
int main() {
    istringstream iss("C++,Java,Python");
    string tok;
    vector<string> parts;
    while (getline(iss, tok, ',')) parts.push_back(tok);
    cout << parts.size() << ":" << parts[2];
    return 0;
}`,
    options: ['3:Python', '3:Java', '1:C++', '2:Python'],
    answer: 0, answerText: '3:Python',
    hint: 'getline(流, 目标string, 分隔符) 可以按任意单字符（逗号、冒号、横杠）切分！',
    steps: [
      '拆出 <code>["C++", "Java", "Python"]</code> 共 3 段，<code>parts[2] = "Python"</code>。'
    ],
    pitfall: 'C++ 标准库没有内置 string.split()，但用 while (getline(iss, tok, \',\')) 三行就能优雅实现！'
  },
  {
    id: 'ioe_03', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'ostringstream 像 cout 一样拼接格式化字符串', filename: 'cpp_oss.cpp',
    prompt: '使用 ostringstream 拼接不同类型数据成 string，输出什么？',
    code: `#include <iostream>
#include <sstream>
#include <iomanip>
using namespace std;
int main() {
    ostringstream oss;
    oss << "Score=" << fixed << setprecision(1) << 98.46;
    cout << oss.str();
    return 0;
}`,
    options: ['Score=98.5', 'Score=98.4', 'Score=98.46', '98.5'],
    answer: 0, answerText: 'Score=98.5',
    hint: 'oss.str() 取出内部拼好的完整字符串，98.46 保留 1 位小数四舍五入为 98.5。',
    steps: [
      '拼得字符串 <code>"Score=98.5"</code> 并打印。'
    ],
    pitfall: '重复使用同一个 stringstream 前，记得既要 ss.str("") 清空内容，又要 ss.clear() 重置 EOF 状态位！'
  },
  {
    id: 'ioe_04', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'ofstream / ifstream 借助 RAII 自动关闭文件', filename: 'cpp_fstream_raii.cpp',
    prompt: 'C++ 的 ifstream / ofstream 与 C 的 FILE* 相比，离开作用域忘记写 .close() 会怎样？',
    code: `{
    std::ofstream out("a.txt");
    out << "Hello";
} // 离开花括号，没手动写 out.close()`,
    options: ['安全！ofstream 析构函数会自动刷新缓冲区并关闭文件句柄（RAII 机制）', '必然泄漏句柄且文件内容为空', '编译报错：必须显式调用 close()', '程序退出时崩溃'],
    answer: 0, answerText: '析构函数会自动刷新并关闭文件（RAII）',
    hint: '这就是 C++ 的 RAII（资源获取即初始化）核心优势：即使中途抛异常离开作用域，析构也会帮你关好文件！',
    steps: [
      '<code>ofstream</code> 离开花括号自动析构，安全刷盘并关闭文件。'
    ],
    pitfall: '打开文件后依然要先检查 if (!in.is_open()) 或 if (!in) 判断有没有打开成功！'
  },
  {
    id: 'ioe_05', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'ofstream 追加写入标志 ios::app', filename: 'cpp_ios_app.cpp',
    prompt: '想用 C++ 的 ofstream 往已有日志文件末尾追加一行而不清空原内容，正确写法是？',
    code: `// 打开 log.txt 并在末尾追加写入`,
    options: ['ofstream out("log.txt", ios::app);', 'ofstream out("log.txt");', 'ifstream out("log.txt", ios::app);', 'ofstream out("log.txt", ios::trunc);'],
    answer: 0, answerText: 'ofstream out("log.txt", ios::app);',
    hint: 'ofstream 默认带 ios::trunc（清空重写），要追加必须传第二个参数 ios::app！',
    steps: [
      '<code>ios::app</code>（append）对应 C 的 <code>"a"</code> 模式，在末尾追加；<code>ios::binary</code> 对应二进制模式。'
    ],
    pitfall: '需要同时追加+二进制时用按位或拼起来：ios::app | ios::binary。'
  },
  {
    id: 'ioe_06', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'try / throw / catch 基本异常捕获流程', filename: 'cpp_try_basic.cpp',
    prompt: '下面代码中 divSafe(10, 0) 抛出异常后，完整输出是什么？',
    code: `#include <iostream>
#include <stdexcept>
using namespace std;
int divSafe(int a, int b) {
    if (b == 0) throw runtime_error("div0");
    return a / b;
}
int main() {
    try {
        cout << divSafe(10, 0) << "A";
    } catch (const runtime_error& e) {
        cout << "ERR:" << e.what();
    }
    cout << " Done";
    return 0;
}`,
    options: ['ERR:div0 Done', 'A ERR:div0 Done', '0A Done', '程序直接终止不打印 Done'],
    answer: 0, answerText: 'ERR:div0 Done',
    hint: 'throw 一执行立刻跳出 try 块进入 catch，后面的 "A" 不会打印；catch 完后程序继续正常执行 " Done"！',
    steps: [
      '抛出异常跳过 <code>cout &lt;&lt; "A"</code>，命中 <code>catch</code> 打印 <code>ERR:div0</code>，异常被处理后继续打印 <code> Done</code>。'
    ],
    pitfall: '捕获标准异常一律按 const 引用捕获（catch (const exception& e)），避免按值捕获导致异常对象切片！'
  },
  {
    id: 'ioe_07', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '提高',
    sub: '异常栈展开（Stack Unwinding）自动调用局部对象析构', filename: 'cpp_unwind.cpp',
    prompt: '抛异常跳过后续语句时，try 块里已经构造好的局部对象会析构吗？输出什么？',
    code: `#include <iostream>
using namespace std;
struct Guard {
    Guard()  { cout << "1"; }
    ~Guard() { cout << "2"; }
};
int main() {
    try {
        Guard g;
        throw 99;
        cout << "3";
    } catch (int) {
        cout << "4";
    }
    return 0;
}`,
    options: ['124', '14', '1324', '142'],
    answer: 0, answerText: '124',
    hint: '离开 try 块进入 catch 之前，C++ 保证按逆序把所有已建好的局部对象全部析构掉（栈展开）！',
    steps: [
      '创建 <code>g</code> 打印 <code>1</code>；<code>throw 99</code> 触发栈展开先析构 <code>g</code> 打印 <code>2</code>（跳过 3）；进入 <code>catch</code> 打印 <code>4</code>，总输出 <code>124</code>。'
    ],
    pitfall: '正因为栈展开只自动析构栈对象不会自动 delete 裸指针，所以 C++ 才极力提倡用 vector / unique_ptr 管内存！'
  },
  {
    id: 'ioe_08', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: '多个 catch 分支与兜底 catch(...)', filename: 'cpp_catch_all.cpp',
    prompt: '抛出一个字符串字面量异常，会命中下面哪个 catch 分支？',
    code: `#include <iostream>
using namespace std;
int main() {
    try {
        throw 3.14;
    } catch (int) {
        cout << "int";
    } catch (const char*) {
        cout << "str";
    } catch (...) {
        cout << "other";
    }
    return 0;
}`,
    options: ['other', 'int', 'str', '编译报错'],
    answer: 0, answerText: 'other',
    hint: 'catch 匹配异常类型时不自动做 double -> int 隐式转换！前两个都不匹配，落入兜底 catch(...)。',
    steps: [
      '<code>3.14</code> 是 <code>double</code>，不匹配 <code>int</code> 和 <code>const char*</code>，由万能兜底 <code>catch(...)</code> 捕获输出 <code>other</code>。'
    ],
    pitfall: 'catch(...) 必须写在所有 catch 分支的最末尾，否则会挡住后面的分支直接编译报错！'
  },
  {
    id: 'ioe_09', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'vector::at() 越界抛出 std::out_of_range', filename: 'cpp_at_exc.cpp',
    prompt: '用 try-catch 捕获 vector::at 越界异常，程序输出什么？',
    code: `#include <iostream>
#include <vector>
#include <stdexcept>
using namespace std;
int main() {
    vector<int> v = {10, 20};
    try {
        cout << v.at(5);
    } catch (const out_of_range&) {
        cout << "OOB";
    }
    return 0;
}`,
    options: ['OOB', '0', '程序直接崩溃无法捕获', '20'],
    answer: 0, answerText: 'OOB',
    hint: 'v.at(5) 检查到 5 >= 2 会标准地抛出 std::out_of_range。',
    steps: [
      '命中 <code>catch (const out_of_range&amp;)</code>，打印 <code>OOB</code> 并正常返回 0。'
    ],
    pitfall: '注意：std::out_of_range 是 std::exception 的子类，用 const std::exception& 也能一并接住。'
  },
  {
    id: 'ioe_10', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'stoi 遇到非法非数字字符串抛出 std::invalid_argument', filename: 'cpp_stoi_exc.cpp',
    prompt: '把 "abc" 传给 std::stoi 会怎样？输出什么？',
    code: `#include <iostream>
#include <string>
#include <stdexcept>
using namespace std;
int main() {
    try {
        int n = stoi("abc");
        cout << n;
    } catch (const invalid_argument&) {
        cout << "BAD";
    }
    return 0;
}`,
    options: ['BAD', '0', '-1', '编译报错'],
    answer: 0, answerText: 'BAD',
    hint: 'C 的 atoi("abc") 默默返回 0；C++ 的 stoi("abc") 会严格抛出 invalid_argument 异常！',
    steps: [
      '<code>stoi</code> 发现无法解析整数，抛出 <code>invalid_argument</code>，输出 <code>BAD</code>。'
    ],
    pitfall: '如果数字超出 int 范围（如 "999999999999"），stoi 会抛出 std::out_of_range 异常。'
  },
  {
    id: 'ioe_11', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '提高',
    sub: 'catch 块中重新抛出当前异常（throw;）', filename: 'cpp_rethrow.cpp',
    prompt: '内层 catch 记录日志后用空 throw; 把原异常继续往上抛，输出什么？',
    code: `#include <iostream>
using namespace std;
void work() {
    try {
        throw 7;
    } catch (int e) {
        cout << "L1:" << e << " ";
        throw;
    }
}
int main() {
    try {
        work();
    } catch (int e) {
        cout << "L2:" << e;
    }
    return 0;
}`,
    options: ['L1:7 L2:7', 'L1:7 ', 'L2:7', '程序崩溃'],
    answer: 0, answerText: 'L1:7 L2:7',
    hint: 'throw;（不带变量）原封不动把当前捕获的异常抛给外层调用者继续处理！',
    steps: [
      '<code>work()</code> 打印 <code>L1:7 </code> 后重新抛出，被 <code>main</code> 接住打印 <code>L2:7</code>。'
    ],
    pitfall: '重新抛出异常一律写 throw; 而不是 throw e;，因为 throw e; 会按静态类型拷贝一次并可能切掉派生异常信息！'
  },
  {
    id: 'ioe_12', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'cin/cout 提速技巧与 sync_with_stdio(false)', filename: 'cpp_fast_io.cpp',
    prompt: '刷算法题数据量很大时，在 main 开头加上下面两句的目的是什么？',
    code: `ios::sync_with_stdio(false);
cin.tie(nullptr);`,
    options: ['关闭 cin/cout 与 stdio 同步并解除绑定，大幅加快读入输出速度（但此后不可混用 printf/scanf）', '让 cin 可以自动读取空格', '自动把所有 int 升级为 long long', '开启多线程并行输出'],
    answer: 0, answerText: '大幅加速 cin/cout，此后不要混用 scanf/printf',
    hint: '默认情况下 C++ 为了兼容 C 的 scanf/printf 做了同步开销，关掉同步后 cin 速度可媲美 scanf！',
    steps: [
      '提速后切记不要再混用 <code>scanf/printf</code>，并且换行优先输出 <code>\'\\n\'</code>（<code>endl</code> 每次强制刷新缓冲区很慢）。'
    ],
    pitfall: '刷大输入量题（如 10⁵ 行输出）别用 endl，改成 "\\n" 速度直接起飞！'
  },
  {
    id: 'ioe_13', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: 'while (cin >> x) 直到输入结束的惯用法', filename: 'cpp_cin_loop.cpp',
    prompt: '在 C++ 中，while (cin >> x) 为什么能直接当成布尔条件判断？',
    code: `int x, sum = 0;
while (cin >> x) sum += x;`,
    options: ['cin >> x 返回流对象本身，流重载了 bool 转换：读成功为 true，遇到 EOF 或格式错误为 false', 'cin >> x 返回读到的整数 x，所以输入 0 会提前退出', 'cin >> x 永远返回 true', '只能用于读 int'],
    answer: 0, answerText: '流对象可隐式转 bool：成功为 true，EOF/出错为 false（输入 0 不会退出）',
    hint: '注意！即使输入的是数字 0，只要读取成功，流状态依然是 true！',
    steps: [
      '<code>cin &gt;&gt; x</code> 返回 <code>istream&amp;</code>，在 <code>while</code> 条件中检查流是否处于良好状态，直到遇到文件尾（Windows 控制台按 Ctrl+Z 回车）或非法字符才变 false。'
    ],
    pitfall: '很多同学误以为输入 0 会让 while (cin >> x) 停下——不会的！它测的是“流有没有出错”，不是测 x 的值！'
  },
  {
    id: 'ioe_14', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '提高',
    sub: 'noexcept 承诺函数绝不抛异常', filename: 'cpp_noexcept.cpp',
    prompt: '函数标了 noexcept，但如果运行中它真的 throw 了一个异常（哪怕外面套了 try-catch），会发生什么？',
    code: `void f() noexcept {
    throw 1;
}`,
    options: ['不会进入外层 catch，而是直接调用 std::terminate() 立即中止程序！', '外层 try-catch 正常接住', 'noexcept 只是注释，运行时不起任何作用', '自动吞掉异常返回 0'],
    answer: 0, answerText: '直接调用 std::terminate() 终止程序，无法被外层 catch',
    hint: 'noexcept 是严肃的契约承诺，违背它程序直接当场终止！',
    steps: [
      '析构函数在 C++11 起默认自带 <code>noexcept</code>，所以<strong>绝不要让析构函数抛出未捕获的异常</strong>！'
    ],
    pitfall: '只给你百分百确定不会抛异常的函数（如简单 getter、swap、移动构造）加 noexcept。'
  },
  {
    id: 'ioe_15', lang: 'cpp', cat: 'cpp_io_exc', type: 'output', diff: '基础',
    sub: '重复使用同一个 stringstream 需先 clear() 再 str("")', filename: 'cpp_ss_reuse.cpp',
    prompt: '复用同一个 stringstream 连续解析两次数字，输出什么？',
    code: `#include <iostream>
#include <sstream>
using namespace std;
int main() {
    stringstream ss;
    int a = 0, b = 0;
    ss << "12"; ss >> a;
    ss.clear(); ss.str("34");
    ss >> b;
    cout << a << " " << b;
    return 0;
}`,
    options: ['12 34', '12 0', '12 12', '34 34'],
    answer: 0, answerText: '12 34',
    hint: '读完 "12" 时 ss 撞到了 EOF 状态，必须调 ss.clear() 清状态位，再 ss.str("34") 换新内容！',
    steps: [
      '如果没有写 <code>ss.clear()</code>，第二次 <code>ss &gt;&gt; b</code> 会因为残留 EOF 状态直接失败，导致 <code>b</code> 保持 <code>0</code>！'
    ],
    pitfall: 'ss.str("") 清的是里面的文字，ss.clear() 清的是错误/EOF 状态标志，复用时两个都要调！'
  },

  // ==================== C++ 多态/模板/异常专项 VS 找 Bug (5 题：bug_46 ~ bug_50) ====================
  {
    id: 'bug_46', lang: 'cpp', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: '重写虚函数漏写 const 导致没覆盖而是隐藏！', filename: 'override_const_bug.cpp',
    prompt: '子类想重写虚函数 show()，但用 Base* 调用时居然还是打印了 "Base"！点出签名不匹配的那一行！',
    vsSymptom: '输出 Base 而不是 Sub（若加上 override 关键字 VS 会立刻报错 C3668 提醒你）',
    code: `#include <iostream>
class Base {
public:
    virtual void show() const { std::cout << "Base"; }
};
class Sub : public Base {
public:
    void show() { std::cout << "Sub"; }
};
int main() {
    Sub s;
    Base *p = &s;
    p->show();
    return 0;
}`,
    bugLines: [8],
    options: [
      '第 8 行 Sub::show() 漏了末尾的 const，函数签名和基类不一致，没构成覆盖！应改为 void show() const override',
      '第 4 行虚函数不能加 const',
      '第 12 行应该用 Sub *p = &s;',
      '第 8 行必须再写一次 virtual'
    ],
    answer: 0, answerText: 'Bug 在第 8 行：漏写 const 导致签名不匹配，未能覆盖基类虚函数',
    fixDiff: {
      before: 'void show() { std::cout << "Sub"; }',
      after: 'void show() const override { std::cout << "Sub"; }'
    },
    steps: [
      '基类是 <code>show() const</code>，子类写成非 <code>const</code> 的 <code>show()</code>，编译器认为这是两个不同函数，基类虚表里仍指着 <code>Base::show()</code>。',
      '只要养成习惯加上 <code>override</code>，编译器立刻帮你抓出漏写 const 或参数类型写错！'
    ],
    pitfall: '所有重写基类虚函数的子类函数，末尾雷打不动写上 override，能提前消灭 90% 的多态翻车！'
  },
  {
    id: 'bug_47', lang: 'cpp', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: '把模板函数实现分到 .cpp 导致多文件 LNK2019', filename: 'tpl_lnk2019_bug.cpp',
    prompt: '照着普通函数的习惯把模板声明放 math.h、实现放 math.cpp，结果 VS 链接报 LNK2019！点出放错文件的根源行！',
    vsSymptom: 'error LNK2019: 无法解析的外部符号 "int __cdecl doubleVal<int>(int)"',
    code: `// === math.h ===
#pragma once
template <typename T>
T doubleVal(T x);

// === math.cpp ===
#include "math.h"
template <typename T>
T doubleVal(T x) { return x + x; }

// === main.cpp ===
#include <iostream>
#include "math.h"
int main() { std::cout << doubleVal(5); }`,
    bugLines: [8, 9],
    options: [
      '第 8-9 行模板实现放进了单独的 math.cpp，编译 math.cpp 时未实例化 doubleVal<int> 触发 LNK2019；应把模板实现直接写进 math.h',
      '第 14 行应该写成 doubleVal<int>(5) 就能链接成功',
      '第 2 行模板头文件不能写 #pragma once',
      '第 3 行应该把 typename 改成 class'
    ],
    answer: 0, answerText: 'Bug 在第 8-9 行：模板定义必须放在头文件中供调用处实例化',
    fixDiff: {
      before: '// 分离在 math.cpp 中定义模板体',
      after: '// 直接把完整模板实现写在 math.h 中\ntemplate <typename T>\nT doubleVal(T x) { return x + x; }'
    },
    steps: [
      '模板在实例化前不生成机器码，把定义藏在另一个 <code>.cpp</code> 里，<code>main.cpp</code> 只能看到声明却找不到实例化实体。'
    ],
    pitfall: '普通函数拆分 .h/.cpp，模板函数/模板类全部写进 .h/.hpp！'
  },
  {
    id: 'bug_48', lang: 'cpp', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: 'catch 基类 exception 写在子类前面导致子类 catch 永远无法执行', filename: 'catch_order_bug.cpp',
    prompt: '明明抛出了 out_of_range，程序却总是打印 "Base" 而不是 "OOB"（VS 还会报警告 C4286）！点出顺序写反的 catch 行！',
    vsSymptom: 'warning C4286: “const std::out_of_range &”: 由基类捕获；实际输出 Base 而非 OOB',
    code: `#include <iostream>
#include <stdexcept>
using namespace std;
int main() {
    try {
        throw out_of_range("bad idx");
    } catch (const exception& e) {
        cout << "Base";
    } catch (const out_of_range& e) {
        cout << "OOB";
    }
    return 0;
}`,
    bugLines: [7, 9],
    options: [
      '第 7、9 行顺序写反了！out_of_range 继承自 exception，基类 catch 放前面把异常全截胡了；必须把更具体的子类 catch 写在前面',
      '第 6 行不能直接 throw out_of_range',
      '第 9 行不应该加 const 引用',
      '第 7 行应该写成 catch (exception* e)'
    ],
    answer: 0, answerText: 'Bug 在第 7、9 行：基类异常 catch 放前面截胡了子类异常',
    fixDiff: {
      before: '} catch (const exception& e) { ...\n} catch (const out_of_range& e) { ...',
      after: '} catch (const out_of_range& e) { ...\n} catch (const exception& e) { ...'
    },
    steps: [
      '<code>catch</code> 从上往下按顺序匹配，基类引用能匹配所有派生类异常，因此必须遵循<strong>“先具体子类，后通用基类，最后 catch(...)”</strong>。'
    ],
    pitfall: '记住排布顺序：子类异常 -> 基类 std::exception -> 万能 catch(...)！'
  },
  {
    id: 'bug_49', lang: 'cpp', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '复用 stringstream 忘调 clear() 导致第二次解析读不出数', filename: 'ss_clear_bug.cpp',
    prompt: '想用同一个 stringstream 依次解析 "10" 和 "20"，结果第二个变量 b 始终是 0！点出漏清状态的位置！',
    vsSymptom: '输出：10 0（而不是期望的 10 20）',
    code: `#include <iostream>
#include <sstream>
using namespace std;
int main() {
    stringstream ss;
    int a = 0, b = 0;
    ss.str("10"); ss >> a;
    ss.str("20"); ss >> b;
    cout << a << " " << b;
    return 0;
}`,
    bugLines: [8],
    options: [
      '第 8 行前漏了 ss.clear()！第 7 行读完 "10" 后流已经进入 EOF 状态，单调 ss.str("20") 不会重置 EOF 标志，导致 ss >> b 静默失败',
      '第 7 行 ss.str("10") 不能传字符串字面量',
      '第 5 行必须使用 istringstream 才支持两次读取',
      '第 8 行应该写成 ss << "20";'
    ],
    answer: 0, answerText: 'Bug 在第 8 行前：复用 stringstream 漏调 ss.clear() 重置 EOF 状态位',
    fixDiff: {
      before: 'ss.str("20"); ss >> b;',
      after: 'ss.clear(); // 重置 EOF / fail 状态位\nss.str("20"); ss >> b;'
    },
    steps: [
      '第一次 <code>ss &gt;&gt; a</code> 读到字符串尾会把 <code>eofbit</code> 置为 1；不调 <code>ss.clear()</code> 清零状态位，后续一切读取都会直接跳过！'
    ],
    pitfall: '懒人避坑法：如果不在超热点循环里，每次解析直接局部新建一个 istringstream iss(s)，彻底免操心 clear()！'
  },
  {
    id: 'bug_50', lang: 'cpp', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '函数模板传不同类型实参导致推导冲突（C2672）', filename: 'tpl_deduce_bug.cpp',
    prompt: '调用 myMin(3, 2.5) 时 VS 直接报 C2672 "未找到匹配的重载函数 / 模板参数 T 存在歧义"！点出出错行！',
    vsSymptom: 'error C2672: “myMin”: 未找到匹配的重载函数（无法推导模板参数 T：int vs double）',
    code: `#include <iostream>
template <typename T>
T myMin(T a, T b) { return a < b ? a : b; }
int main() {
    std::cout << myMin(3, 2.5);
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行传了 int 和 double 两种不同类型，而模板只有一个 T，推导阶段不会自动隐式转换！应写 myMin<double>(3, 2.5) 或改成双模板参数 <T, U>',
      '第 3 行模板函数不能用三目运算符',
      '第 2 行应该把 typename 改成 int',
      '第 5 行不能直接把模板返回值传给 cout'
    ],
    answer: 0, answerText: 'Bug 在第 5 行：单参数模板 T 无法同时推导为 int 和 double',
    fixDiff: {
      before: 'std::cout << myMin(3, 2.5);',
      after: 'std::cout << myMin<double>(3, 2.5); // 显式指定类型，或改成 myMin(3.0, 2.5)'
    },
    steps: [
      '函数模板实参推导非常严格，不会在推导阶段帮你把 <code>int</code> 转成 <code>double</code>；显式写 <code>&lt;double&gt;</code> 或统一实参类型即可。'
    ],
    pitfall: '用 std::min / std::max 遇到 int 和 vector.size() 比较报一长串红色模板错时，99% 就是这个原因！'
  }
];
