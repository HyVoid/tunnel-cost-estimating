# 钻爆隧道成本估算与材料 BOQ 工具（Excel 实施方案）

---

## 一、 方案总览与核心设计原则

### 1.1 产品定位与职责边界
本工具定位为 **Drill-and-Blast Tunnel Estimating & BOQ Engine（钻爆隧道工程量与成本估算引擎）**，旨在支持客户从“劳务分包（Manpower Supply）”向“钻爆隧道全流程施工承包（End-to-End Tunnel Contractor）”转型。

为确保工具轻量化、可复用且风险可控，必须在系统设计中严格执行以下职责边界：
*   **Excel 负责（计算引擎职责）**：基于项目几何参数与工程师确认的施工假设，自动执行 `工程量计算 (Quantity Takeoff)` $\rightarrow$ `施工循环与工期推演 (Cycle & Duration)` $\rightarrow$ `材料 BOQ 生成` $\rightarrow$ `设备与人工资源核算` $\rightarrow$ `总成本与单位经济指标汇总`。
*   **人工/专业判断负责（工程输入职责）**：围岩等级判定、爆破孔网参数（Blast Pattern）、炸药单耗与安全装药方案、支护等级设计及供应商采购谈判，均作为受控输入项由专业工程师或商务人员填报，**Excel 不进行自动爆破或支护设计**。

### 1.2 核心建模与防错原则
1.  **量价完全分离（Qty-Rate Decoupling）**：工程量计算逻辑与单价数据库彻底解耦，后续更新材料/设备单价或切换供应商时，无需修改任何工程量公式。
2.  **循环与工期双驱动（Cycle & Duration Driven）**：突破传统“体积 $\times$ 单价”的静态估算缺陷，区分**循环驱动型成本**（炸药、钻孔耗材、装载运输）与**工期驱动型成本**（通风、排水、照明、管理人工、设备月租）。
3.  **单一数据源（Single Source of Truth）**：所有关键参数仅在一个单元格录入，下游计算表通过规范引用或命名区域（Named Ranges）调用，杜绝硬编码（Hard-coding）。
4.  **支持多围岩分段扩展**：在保持轻量的前提下，支持将一条隧道按地质条件划分为 1 至 5 个围岩段落（Zone / Rock Class），分别应用对应支护与爆破假设后自动汇总，解决真实隧道地质变化导致成本失真的难点。

---

## 二、 工作簿整体架构（9-Sheet 蓝图）

工作簿严格控制在 **9 个核心工作表**，按“输入层 $\rightarrow$ 数据库层 $\rightarrow$ 计算引擎层 $\rightarrow$ 输出与决策层”自左向右排列：

### 2.1 数据流向架构
```text
[01_Project_Inputs] ──┐
                      ├──▶ [04_DB_Calc_Engine] ──┬──▶ [05_Material_BOQ] ──┐
[02_Eng_Assumptions] ─┘        (核心算量与工期)   │                        │
                                                 └──▶ [06_Equip_Labour] ──┼──▶ [07_Cost_Summary] ──┬──▶ [09_Dashboard]
[03_Rate_Database] ───────────────────────────────┴───────────────────────┘          ▲             │
  (材料/设备/人工单价)                                                               │             └──▶ [08_Scenario_Analysis]
                                                                                     └────────────────── (多方案与敏感性对比)
```

### 2.2 工作表职责清单

| 编号 | 工作表名称 | 层级分类 | 核心职责 | 主要维护角色 |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `01_Project_Inputs` | 输入层 | 项目基础信息、隧道几何断面、地质分段长度、班制与商务参数 | 项目经理 / 投标经理 |
| **02** | `02_Eng_Assumptions` | 输入层 | 钻爆参数、单循环作业时间、超挖与松散系数、各围岩等级支护假设 | 隧道工程师 / 爆破工程师 |
| **03** | `03_Rate_Database` | 数据库层 | 材料单价、设备小时/月度费率、人工班组工时费率、现场运营费率 | 采购 / 商务估算师 |
| **04** | `04_DB_Calc_Engine` | 计算引擎 | 开挖量、出渣量、爆破循环数、钻孔量、材料理论/含损量、工期推算 | **系统锁定（全公式）** |
| **05** | `05_Material_BOQ` | 输出层 | 自动化材料工程量清单（含净用量、采购量、单价、合价与占比） | 估算师 / 采购计划 |
| **06** | `06_Equip_Labour` | 计算/输出 | 设备台班/工时需求核算、人工班组编制与成本核算（衔接原劳务经验） | 施工经理 / 估算师 |
| **07** | `07_Cost_Summary` | 输出层 | 三层成本汇总（直接费、现场运营费、商业加成）及单位经济指标 | 估算师 / 商务总监 |
| **08** | `08_Scenario_Analysis`| 分析层 | 基准/悲观/乐观多情景对比、进尺/岩体/单价敏感性矩阵 | 投标经理 / 管理层 |
| **09** | `09_Dashboard` | 决策层 | 一页纸管理看板：核心工程指标、BOQ 摘要、成本结构与单价分析 | 公司管理层 / 客户汇报 |

---

## 三、 逐表详细设计方案与核心公式

### Sheet 01：`01_Project_Inputs`（项目基础输入表）
用于定义“要挖一条什么样的隧道”以及基本的施工组织和商务口径。

#### 核心字段设计
| 模块 | 字段名称 | 单位 | 输入方式 | 命名区域建议 | 说明 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **项目信息** | Project Name / Code / Currency / Base Date | 文本/日期 | 手动/下拉 | `inp_Currency` | 统一全表货币符号与报价基准日 |
| **隧道几何** | Total Tunnel Length ($L$) | $\text{m}$ | 自动汇总 | `inp_Length` | 由下方“地质分段表”自动求和，防漏算 |
| | Design Cross-Sectional Area ($A$) | $\text{m}^2$ | 手动输入 | `inp_Area` | 设计开挖断面面积（净空+支护厚度） |
| | Lined Perimeter ($P_{\text{lined}}$) | $\text{m}$ | 手动输入 | `inp_Perim` | 需喷射混凝土/挂网的拱顶及边墙周长 |
| | Excavation Method | 文本 | 下拉菜单 | `inp_Method` | Full Face（全断面）/ Heading & Bench（台阶法） |
| **地质分段** | Rock Class I – V Segment Lengths ($L_1 \dots L_5$) | $\text{m}$ | 手动输入 | `rng_SegLen` | 允许按围岩等级分配长度；若单一地质则全填一档 |
| **施工班制** | Working Hours per Shift / Shifts per Day | $\text{hr}$ / 班 | 手动输入 | `inp_HrsDay` | 例如 $10\text{ hr/shift} \times 2\text{ shifts} = 20\text{ hr/day}$ |
| | Working Days per Month | $\text{days}$ | 手动输入 | `inp_DaysMth` | 通常取 26–28 天（扣除检修/节假日） |
| | Equipment Availability / Utilization Factor | $\%$ | 手动输入 | `inp_Util` | 设备综合可动率（如 $85\%$） |
| **商务参数** | Overhead / Contingency / Margin Rates | $\%$ | 手动输入 | `inp_OH`, `inp_Cont`, `inp_Margin` | 间接管理费、不可预见费、承包商利润率 |

---

### Sheet 02：`02_Eng_Assumptions`（工程假设与施工参数表）
将专业工程师确认的施工工艺参数结构化，按 **Rock Class I 至 V** 建立参数矩阵，实现不同地质条件下的精准联动。

#### 核心参数矩阵设计（列：Rock Class I ~ V）
1.  **钻爆循环参数（Drill & Blast）**：
    *   设计炮孔深度（Hole Depth, $H_{\text{depth}}$，$\text{m}$）
    *   有效进尺 / 炮孔利用率（Pull Length, $L_{\text{pull}}$，$\text{m/round}$；自动校验利用率 $L_{\text{pull}} / H_{\text{depth}}$ 是否在 $80\%\text{–}95\%$ 合理区间）
    *   每循环炮孔数（Holes per Round, $N_{\text{holes}}$，个）
    *   炸药估算模式选择（下拉切换：`By Powder Factor` 按单耗 $\text{kg/m}^3$ 或 `By Charge per Hole` 按单孔装药量 $\text{kg/hole}$）
    *   炸药单耗（Powder Factor, $q$，$\text{kg/m}^3$）或单循环炸药量（$\text{kg/round}$）
    *   每孔雷管消耗（Detonators per Hole，通常 $1.0\text{–}1.05$ 含备用损耗）
    *   钻具消耗系数（钻头/钻杆寿命：$\text{m/bit}$、$\text{m/rod}$）
2.  **体积修正系数（Volume Factors）**：
    *   超挖率（Overbreak Allowance, $r_{\text{ob}}$，$\%$，如 $8\%\text{–}15\%$）
    *   爆破岩石松散系数（Swell / Bulking Factor, $f_{\text{swell}}$，通常 $1.50\text{–}1.70$，用于计算真实出渣体积）
3.  **支护参数（Support Assumptions）**：
    *   喷射混凝土设计厚度（Shotcrete Thickness, $t_{\text{shot}}$，$\text{m}$）及回弹损耗率（Rebound Loss, $r_{\text{reb}}$，$\%$，通常 $15\%\text{–}25\%$）
    *   系统锚杆：单根长度（$\text{m}$）、环向排数/每环根数（$\text{No./ring}$）、纵向间距（$\text{m}$）
    *   钢筋网覆盖比例（$\%$）及搭接损耗率（$\%$）
    *   钢拱架（Steel Arch / Rib）：单榀重量（$\text{kg/set}$ 或 $\text{ton/set}$）、纵向间距（$\text{m}$）
    *   二衬混凝土设计厚度（若包含在承包范围内，$\text{m}$）
4.  **单循环时间分解（Cycle Time Breakdown，$\text{hours/cycle}$）**：
    *   测量放线与钻车就位（Marking & Positioning）
    *   钻孔作业（Drilling，可按 `总孔长 / (钻臂数 * 净钻速)` 自动计算或手动覆盖）
    *   装药与联线起爆（Charging & Blasting）
    *   爆破通风排烟（Ventilation）
    *   撬毛与出渣（Scaling & Mucking，可按 `单循环松散渣量 / 装载运输综合效率` 自动校验）
    *   初期支护（Support Installation）
    *   **单循环总时间**（`Total Cycle Time` = 以上各项之和 $\times$ $(1 + \text{不可预见延误系数})$）

---

### Sheet 03：`03_Rate_Database`（统一单价数据库）
包含四个标准化结构化表格（Excel Table，如 `tbl_MatRates`、`tbl_EquipRates`、`tbl_LabRates`、`tbl_SiteRates`），确保后续使用 `XLOOKUP` 动态抓取。

1.  **Table A：材料单价库（Material Rates）**
    *   字段：`Item_Code` | `Category` (Blasting / Drilling / Support / Concrete) | `Material_Name` | `Unit` | `Unit_Rate` | `Wastage_%` | `Supplier_Ref` | `Last_Updated`
2.  **Table B：设备费率库（Equipment Rates）**
    *   字段：`Equip_Code` | `Equipment_Name` | `Cost_Driver` (`Cycle-Driven` 按作业小时 / `Duration-Driven` 按日历天或月) | `Ownership_Type` (Owned / Rented) | `Base_Rate` (折旧或租赁费) | `Fuel_Power_Rate` (油电费/hr) | `Maint_Rate` (维保费/hr) | `Total_All_In_Rate` (自动合计)
3.  **Table C：人工费率库（Labour Rates）**
    *   字段：`Role_Code` | `Role_Title` (Driller / Blaster / Jumbo Operator / Loader Operator / Truck Driver / Mechanic / Supervisor / General Labour 等) | `Pay_Basis` (Hourly / Daily / Monthly) | `Base_Rate` | `Burden_%` (社保、住宿、食宿、加班津贴系数) | `Loaded_Rate` (综合人工单价)
4.  **Table D：现场运营费率库（Site Operating Rates）**
    *   字段：`Op_Code` | `Item` (主通风电费、排水能耗、洞内照明、施工供水、炸药库安保、营地运维等) | `Unit` (Per Month / Per Day / Per m) | `Unit_Rate`

---

### Sheet 04：`04_DB_Calc_Engine`（钻爆工程量与工期计算引擎）
**本表为全公式自动计算区域，严禁手动输入**。按 Rock Class I ~ V 分列计算，最右侧自动生成 `Project Total`（全线汇总）。

#### 核心数学逻辑与 Excel 公式模板
假设当前列（如 `C` 列）对应某围岩段落：

1.  **开挖与出渣体积（Excavation & Mucking）**
    *   理论开挖方量：$V_{\text{theo}} = A \times L_i$
        *   Excel: `=inp_Area * C5`
    *   实际开挖方量（含超挖）：$V_{\text{exc}} = V_{\text{theo}} \times (1 + r_{\text{ob}})$
        *   Excel: `=C10 * (1 + INDEX('02_Eng_Assumptions'!$C$15:$G$15, 1, COLUMN()-2))`
    *   实际松散出渣方量：$V_{\text{muck}} = V_{\text{exc}} \times f_{\text{swell}}$
        *   Excel: `=C11 * C12`
2.  **爆破循环与进尺（Blast Cycles）**
    *   爆破循环数：$N_{\text{cycles}} = \lceil L_i / L_{\text{pull}} \rceil$
        *   Excel: `=IF(C5=0, 0, ROUNDUP(C5 / C16, 0))`
3.  **钻孔与耗材工程量（Drilling & Consumables）**
    *   总钻孔进尺：$D_{\text{total}} = N_{\text{holes}} \times H_{\text{depth}} \times N_{\text{cycles}}$
        *   Excel: `=C17 * C18 * C19`
    *   钻头/钻杆预计消耗数量：$Q_{\text{bits}} = \lceil D_{\text{total}} / \text{Life}_{\text{bit}} \rceil$
        *   Excel: `=ROUNDUP(C20 / C21, 0)`
4.  **炸药与爆破器材（Explosives & Detonators）**
    *   双模式炸药计算（按单耗或按单循环自动切换）：
        $$Q_{\text{exp}} = \begin{cases} V_{\text{exc}} \times q & (\text{By Powder Factor}) \\ Q_{\text{cycle}} \times N_{\text{cycles}} & (\text{By Cycle}) \end{cases}$$
        *   Excel: `=IF(C23="By Powder Factor", C11 * C24, C25 * C19)`
    *   反算核验单耗（Sanity Check）：`Implied PF` = `=IFERROR(C26 / C11, 0)`（用于交叉验证数据是否异常）
    *   雷管总数量：$Q_{\text{det}} = N_{\text{holes}} \times N_{\text{cycles}} \times f_{\text{det}}$
        *   Excel: `=ROUNDUP(C17 * C19 * C27, 0)`
5.  **初期支护工程量（Support Quantities）**
    *   喷射混凝土量（考虑回弹与超挖表面积增加）：
        $$V_{\text{shot}} = P_{\text{lined}} \times t_{\text{shot}} \times L_i \times (1 + r_{\text{reb}}) \times (1 + r_{\text{ob}})$$
        *   Excel: `=inp_Perim * C30 * C5 * (1 + C31) * (1 + C13)`
    *   锚杆数量（按纵向间距取整加首尾修正）：
        $$Q_{\text{bolts}} = N_{\text{ring\_bolts}} \times \left\lceil \frac{L_i}{S_{\text{long}}} \right\rceil$$
        *   Excel: `=IF(OR(C5=0, C33=0), 0, C32 * ROUNDUP(C5 / C33, 0))`
    *   钢筋网面积：$A_{\text{mesh}} = P_{\text{lined}} \times L_i \times r_{\text{cov}} \times (1 + r_{\text{lap}})$
    *   钢拱架重量：$W_{\text{steel}} = W_{\text{set}} \times \lceil L_i / S_{\text{arch}} \rceil$
6.  **工期与进度推演（Schedule & Productivity Engine）**
    *   该段落总作业小时：$T_{\text{total\_hr}} = N_{\text{cycles}} \times T_{\text{cycle}}$
    *   该段落预计施工天数：$D_{\text{days}} = T_{\text{total\_hr}} / (\text{Hours/Day} \times \text{Availability})$
        *   Excel: `=C40 / (inp_HrsDay * inp_Util)`
    *   平均日进尺（Expected Advance Rate, $\text{m/day}$）：`=IFERROR(C5 / C41, 0)`
    *   总预计施工月数：`=SUM(C41:G41) / inp_DaysMth`（该数值直接驱动下游的按月设备租赁费、人工月薪和现场运营费！）

---

### Sheet 05：`05_Material_BOQ`（材料工程量清单与成本表）
直接交付给采购、投标及项目管理团队的标准 BOQ 报表。

#### 表结构设计
| 列号 | 字段名称 | 数据来源与公式逻辑 |
| :--- | :--- | :--- |
| A | `Item Code` | 对应 `03_Rate_Database` 的材料编码 |
| B | `Category` | Blasting / Drilling / Support / Concrete |
| C | `BOQ Item Description` | `=XLOOKUP(A5, tbl_MatRates[Item_Code], tbl_MatRates[Material_Name])` |
| D | `Unit` | `=XLOOKUP(A5, tbl_MatRates[Item_Code], tbl_MatRates[Unit])` |
| E | `Net Quantity (理论/计算量)` | 直接引用 `04_DB_Calc_Engine` 的全线汇总值 |
| F | `Procurement Wastage (%)` | `=XLOOKUP(A5, tbl_MatRates[Item_Code], tbl_MatRates[Wastage_%])` |
| G | `Billable / Procurement Qty` | `=ROUNDUP(E5 * (1 + F5), 0)`（指导实际采购量） |
| H | `Unit Rate` | `=XLOOKUP(A5, tbl_MatRates[Item_Code], tbl_MatRates[Unit_Rate])` |
| I | `Total Amount` | `=G5 * H5` |
| J | `Cost per Meter` | `=IFERROR(I5 / inp_Length, 0)` |
| K | `Share of Material Cost (%)` | `=IFERROR(I5 / $I$30, 0)` |

---

### Sheet 06：`06_Equip_Labour`（设备与人工资源成本核算表）
将客户原有 `Manpower Supply` 的核心经验，平滑升级为全流程施工资源核算模型。

#### 模块 A：设备需求与成本核算（Equipment Schedule）
按设备属性分两类自动核算：
1.  **循环作业类设备（Cycle-Driven）**：如凿岩台车（Drill Jumbo）、装载机/扒渣机（Loader/Mucker）、自卸车（Dump Trucks）、湿喷机（Shotcrete Robot）。
    *   **工时公式**：`Required Hours = (单循环该工序耗时) * Total_Cycles * Fleet_Qty`（如自卸车根据 `单循环松散渣量 / 车厢容积 * 单趟往返时间` 自动测算所需台数或总台时）。
    *   **成本公式**：`Total Cost = Required Hours * All-In Hourly Rate`（`XLOOKUP` 自 `03_Rate_Database`）。
2.  **工期保障类设备（Duration-Driven）**：如主通风机（Ventilation Fan）、空压机（Compressor）、排水泵（Dewatering Pumps）、洞外发电机组。
    *   **工时/月数公式**：联动 `04_DB_Calc_Engine` 推导出的总施工天数/总月数 $\times$ 每日运行时长 $\times$ 设备台数。

#### 模块 B：人工班组配置与成本核算（Crew & Labour Cost）
保留客户熟悉的按工种排班逻辑，并与隧道总工期挂钩：
*   **结构**：`Role_Code` | `Role Title` | `Crew per Shift (每班人数)` | `Shifts/Day` | `Total Headcount (总配置人数)` | `Pay Basis` | `Total Duration (Months/Days/Hours)` | `Loaded Rate` | `Total Labour Cost`
*   **典型工种清单**：钻孔工（Driller）、爆破工（Blaster）、爆破辅助工（Helper）、机械操作手（Jumbo/Loader/Truck Operators）、支护工（Shotcrete/Bolt Crew）、机修电工（Mechanic/Electrician）、现场班长/主管（Supervisor）、普工（General Labour）。
*   **核心公式**：`=Headcount * Duration_Units * XLOOKUP(Role_Code, tbl_LabRates[Role_Code], tbl_LabRates[Loaded_Rate])`

---

### Sheet 07：`07_Cost_Summary`（项目总成本与单位经济汇总表）
采用国际隧道工程通用的三层成本结构，兼顾工程成本控制与商务报价决策：

| 成本层级 | 成本细项 | 数据来源 | 总金额 (Total) | 单米成本 ($\text{/m}$) | 单方成本 ($\text{/m}^3$) | 占比 ($\%$) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **一、直接工程费 (Direct Cost)** | 1. 爆破与钻孔耗材 | `SUMIFS` 自 Sheet 05 | Auto | Auto | Auto | Auto |
| | 2. 支护与混凝土材料 | `SUMIFS` 自 Sheet 05 | Auto | Auto | Auto | Auto |
| | 3. 施工人工费（含班组） | 引用自 Sheet 06 | Auto | Auto | Auto | Auto |
| | 4. 施工机械与运输设备费 | 引用自 Sheet 06 | Auto | Auto | Auto | Auto |
| | **直接费小计 (Subtotal Direct)** | `SUM` | **Auto** | **Auto** | **Auto** | **Auto** |
| **二、现场运营费 (Site Operating)** | 通风电耗、照明、供水、排水、营地及炸药库安保 | 按总工期 $\times$ Sheet 03 费率 | Auto | Auto | Auto | Auto |
| | **现场施工总成本 (Total Construction Cost)** | Direct + Site Operating | **Auto** | **Auto** | **Auto** | **Auto** |
| **三、商务与风险层 (Commercial)** | 1. 公司管理费 (Overhead) | Construction Cost $\times$ `inp_OH` | Auto | Auto | Auto | Auto |
| | 2. 不可预见与地质风险金 (Contingency) | Construction Cost $\times$ `inp_Cont` | Auto | Auto | Auto | Auto |
| | 3. 承包商目标利润 (Margin) | `(Cost + OH + Cont)` $\times$ `inp_Margin` | Auto | Auto | Auto | Auto |
| **四、项目总报价/总估算** | **Total Project Price / Estimate** | 汇总 | **Auto** | **Auto** | **Auto** | **$100\%$** |

---

### Sheet 08：`08_Scenario_Analysis`（多情景对比与敏感性分析）
针对隧道施工“岩体不确定、进尺效率敏感、单价波动”的痛点，内置两项轻量分析工具：
1.  **三情景对比表（Scenario Switcher）**：
    *   设置 `Base Case（基准方案）`、`Adverse Rock Case（地质恶化：围岩降级+支护加密+进尺下降）`、`High Efficiency Case（高效施工方案）` 三套参数预设。
    *   对比输出：总工期（月）、总成本、$\text{Cost/m}$、$\text{Cost/m}^3$、炸药与喷浆核心材料增量。
2.  **双变量敏感性矩阵（2-Way Data Table）**：
    *   利用 Excel 原生 `数据表（What-If Analysis -> Data Table）` 功能，一键生成：
        *   **矩阵 1**：`有效进尺 (Pull Length)` vs `单循环耗时 (Cycle Time)` 对 **每米综合成本（$\text{Cost/m}$）** 的影响。
        *   **矩阵 2**：`主要材料价格波动 (-10% ~ +20%)` vs `超挖率变化 (5% ~ 20%)` 对 **项目总利润率** 的影响。

---

### Sheet 09：`09_Dashboard`（高管与投标决策看板）
布局严格限制在一页 A4 横向打印区域内，不堆砌复杂控件，聚焦管理层最关心的 4 个维度：
1.  **顶部 KPI 卡片区（6 张核心卡片）**：
    *   隧道总长（$\text{m}$） | 总开挖方量（$\text{m}^3$） | 总爆破循环数（次） | 预计总工期（月） | **项目总估算成本** | **单位经济指标（$\text{Cost/m}$ & $\text{Cost/m}^3$）**
2.  **左侧图表区**：
    *   **成本结构堆叠柱状图/饼图**：清晰对比 Material vs Labour vs Equipment vs Site Operating vs Commercial 的占比（直观体现从纯人工到全包施工的成本结构跃迁）。
    *   **直接费分项排序条形图**：快速识别前 5 大成本驱动项（Top Cost Drivers）。
3.  **右侧摘要表区**：
    *   **核心材料 BOQ 采购清单摘要**（炸药 $\text{kg}$、雷管发数、喷射混凝土 $\text{m}^3$、锚杆根数、钢拱架吨数、钻具数量）。
    *   **系统校验状态灯（Model Health Check）**：绿色 `ALL CHECKS PASSED` 或红色告警提示，确保汇报数据零差错。

---

## 四、 Excel 技术规范与防错校验机制

### 4.1 视觉与格式规范（国际建模标准）
为降低非 Excel 专家的误操作风险，全工作簿强制执行统一色彩编码，并在 `01_Project_Inputs` 顶部放置图例说明：
*   **用户输入单元格**：浅蓝色底纹（`#DDEBF7`）+ 蓝色字体（`#0000FF`），**不锁定**。
*   **表内公式单元格**：白色/浅灰底纹 + 黑色字体（`#000000`），**锁定保护**。
*   **跨表引用单元格**：绿色字体（`#008000`），便于审计数据链路。
*   **关键输出/汇总行**：深蓝底白字或加粗上下双框线。

### 4.2 内置数据完整性与工程防呆校验（Error Checks）
在 `04_DB_Calc_Engine` 和 `07_Cost_Summary` 顶部设置隐蔽但联动至 Dashboard 的校验条：
1.  **逻辑一致性校验**：
    *   `长度核对`：各围岩分段长度之和必须等于项目总长，且大于 $0$。
    *   `单价缺失检查`：使用 `=COUNTIF(BOQ_UnitRate_Range, 0)` 检测是否存在匹配不到单价的孤立项。
    *   `总额对账检查`：`Material BOQ 总和 + Equip/Labour 总和` 与 `Cost Summary 直接费` 差值必须 $< 0.01$。
2.  **工程合理性软预警（条件格式标黄提示，不阻断计算）**：
    *   炮孔利用率（$L_{\text{pull}} / H_{\text{depth}}$）$> 100\%$ 或 $< 70\%$ 时标红预警。
    *   反算炸药单耗（Powder Factor）超出常规范围（如 $< 0.5\text{ kg/m}^3$ 或 $> 3.5\text{ kg/m}^3$）时标黄提示工程师复核。
    *   喷射混凝土回弹率未填（$= 0\%$）时提示复核。

### 4.3 公式兼容性与工作表保护
*   **函数选型**：优先使用 `XLOOKUP`、`SUMIFS`、`ROUNDUP`、`IFERROR`（若客户使用 Office 2019 以下旧版本，则降级统一采用 `INDEX/MATCH` 替代 `XLOOKUP`）。严禁使用 `INDIRECT`、`OFFSET` 等易失性函数，确保大参数修改时响应流畅。
*   **权限控制**：交付前开启工作表保护（Protect Sheet，可设无密码或由管理员保管密码），仅允许编辑蓝色输入区，彻底杜绝现场人员误删核心计算引擎公式。

---

## 五、 实施落地路线图（4 周敏捷交付计划）

| 阶段 | 时间周期 | 核心任务与产出物 | 客户方配合事项 |
| :--- | :--- | :--- | :--- |
| **Phase 1：口径对齐与数据收集** | 第 1 周 | 1. 确认隧道典型断面类型与围岩分级习惯<br>2. 锁定材料、设备、人工的计价口径与单位<br>3. 确认客户现有的劳务班组编制清单 | 提供历史人工报价表、供应商参考报价单及典型施工工艺习惯 |
| **Phase 2：原型搭建与引擎开发** | 第 2 周 | 1. 完成 Sheet 01–07 的框架搭建与公式联动<br>2. 建立命名区域与单价数据库模板<br>3. 实现“几何 $\rightarrow$ 循环 $\rightarrow$ BOQ $\rightarrow$ 成本”闭环 | 工程师核对 `02_Eng_Assumptions` 中的公式逻辑与支护计算方式 |
| **Phase 3：历史项目回测与 UAT** | 第 3 周 | 1. 导入 1–2 个已知项目或模拟案例进行端到端试算<br>2. 搭建 Sheet 08 情景分析与 Sheet 09 Dashboard<br>3. 完善校验警报、格式规范与打印排版 | 参与用户验收测试（UAT），比对系统产出与经验值偏差并微调 |
| **Phase 4：模板固化与移交培训** | 第 4 周 | 1. 锁定公式保护，输出空白标准主模板（`.xlsx`）<br>2. 编写《工具操作手册与参数维护指南》<br>3. 开展团队实操培训（估算师 + 工程师 + 商务） | 签署验收确认，正式纳入新项目投标与成本评估标准流程 |

---

## 六、 风险管控与二期演进建议

### 6.1 责任边界声明（建议内置于 `01_Project_Inputs` 醒目位置）
> **Disclaimer / 使用边界声明**：本工具仅作为钻爆隧道施工工程量测算、资源规划与财务成本估算的标准化计算引擎。工具内所有爆破参数、围岩支护等级及循环时间假设均须由具备资质的隧道/爆破/岩土工程师审核确认。本工具输出结果不构成爆破安全设计或地质支护设计依据。

### 6.2 二期平滑扩展方向（Actual vs. Estimated 成本控制）
待客户成功承接首个全流程钻爆隧道项目后，无需推翻现有架构，只需在现有工作簿基础上挂载 1 个 **`10_Actual_Tracking`（施工实耗追踪表）** 即可完成管理升级：
*   按月/按循环录入实际进尺、实际领料量（炸药/雷管/喷浆料）及实际设备工时；
*   自动对比 `04_DB_Calc_Engine` 与 `05_Material_BOQ` 的估算基准，输出**量差（Quantity Variance）**、**价差（Price Variance）**与**效率偏差（Cycle Time Variance）**，并将真实历史消耗数据反哺更新至 `02_Eng_Assumptions`，形成企业自有的钻爆隧道定额知识库。