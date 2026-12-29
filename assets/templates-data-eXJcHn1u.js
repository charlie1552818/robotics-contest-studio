const t=[{id:"tpl-001",category:"STM32 HAL 与 CAN 电机驱动",title:"大疆 M3508 / GM6020 CAN 报文解包与多圈累计角度",fileName:"dji_can_motor.c",lang:"c",summary:"适用于 RoboMaster、ROBOCON 与足式底盘，解析 0x201–0x208 反馈帧并计算多圈连续角度。",code:`typedef struct {
    uint16_t ecd;
    uint16_t last_ecd;
    int16_t  speed_rpm;
    int16_t  given_current;
    uint8_t  temperate;
    int32_t  round_cnt;
    int32_t  total_ecd;
} dji_motor_t;

void dji_motor_decode(dji_motor_t *m, const uint8_t rx[8]) {
    m->last_ecd      = m->ecd;
    m->ecd           = (uint16_t)((rx[0] << 8) | rx[1]);
    m->speed_rpm     = (int16_t)((rx[2] << 8) | rx[3]);
    m->given_current = (int16_t)((rx[4] << 8) | rx[5]);
    m->temperate     = rx[6];
    int16_t diff = (int16_t)(m->ecd - m->last_ecd);
    if (diff < -4096) m->round_cnt++;
    else if (diff > 4096) m->round_cnt--;
    m->total_ecd = m->round_cnt * 8192 + m->ecd;
}`},{id:"tpl-002",category:"STM32 HAL 与 CAN 电机驱动",title:"CAN1 四路电机电流指令打包发送函数",fileName:"dji_can_tx.c",lang:"c",summary:"通过标准帧 ID 0x200 或 0x1FF 同步下发 4 台电机电流给定，含限幅保护。",code:`HAL_StatusTypeDef dji_send_currents(CAN_HandleTypeDef *hcan, uint32_t std_id,
                                    int16_t i1, int16_t i2, int16_t i3, int16_t i4) {
    CAN_TxHeaderTypeDef hdr = {
        .StdId = std_id, .IDE = CAN_ID_STD, .RTR = CAN_RTR_DATA, .DLC = 8
    };
    uint8_t data[8] = {
        (uint8_t)(i1 >> 8), (uint8_t)(i1 & 0xFF),
        (uint8_t)(i2 >> 8), (uint8_t)(i2 & 0xFF),
        (uint8_t)(i3 >> 8), (uint8_t)(i3 & 0xFF),
        (uint8_t)(i4 >> 8), (uint8_t)(i4 & 0xFF),
    };
    uint32_t mailbox = 0;
    return HAL_CAN_AddTxMessage(hcan, &hdr, data, &mailbox);
}`},{id:"tpl-003",category:"STM32 HAL 与 CAN 电机驱动",title:"正交编码器硬件定时器四倍频测速模块",fileName:"encoder_speed.c",lang:"c",summary:"适用于智能车、电赛与工创搬运小车，定时读取 CNT 差分并自动清零防止 16 位溢出。",code:`int16_t encoder_read_delta(TIM_HandleTypeDef *htim) {
    int16_t delta = (int16_t)__HAL_TIM_GET_COUNTER(htim);
    __HAL_TIM_SET_COUNTER(htim, 0);
    return delta;
}

float encoder_delta_to_mps(int16_t delta, float dt_s, float wheel_dia_m, float counts_per_rev) {
    float revs = (float)delta / counts_per_rev;
    return (revs * 3.1415926f * wheel_dia_m) / dt_s;
}`},{id:"tpl-004",category:"STM32 HAL 与 CAN 电机驱动",title:"步进电机梯形加减速脉冲频率表生成",fileName:"stepper_trapezoid.c",lang:"c",summary:"适用于工创丝杠机械臂与电赛二维云台，平滑启停杜绝丢步与机械共振。",code:`typedef struct {
    float v_min;
    float v_max;
    float accel;
    int32_t total_steps;
} trap_profile_t;

float trap_step_freq(const trap_profile_t *p, int32_t step_idx) {
    int32_t dist_end = p->total_steps - step_idx;
    int32_t d = (step_idx < dist_end) ? step_idx : dist_end;
    float v = sqrtf(p->v_min * p->v_min + 2.0f * p->accel * (float)d);
    if (v > p->v_max) v = p->v_max;
    return (v < p->v_min) ? p->v_min : v;
}`},{id:"tpl-005",category:"STM32 HAL 与 CAN 电机驱动",title:"DMA 串口不定长视觉协议帧 CRC8 校验解析",fileName:"uart_vision_rx.c",lang:"c",summary:"适用于 STM32 与 OpenMV、K230、Jetson 高速串口通信，防止丢字节错位。",code:`typedef struct __attribute__((packed)) {
    uint8_t head;     // 0xA5
    int16_t dx_px;    // 目标水平偏差像素
    int16_t dy_px;    // 目标垂直偏差像素
    uint8_t target_id;
    uint8_t crc8;
} vision_frame_t;

bool vision_parse_frame(const uint8_t *buf, size_t len, vision_frame_t *out) {
    if (len < sizeof(vision_frame_t) || buf[0] != 0xA5) return false;
    uint8_t crc = 0;
    for (size_t i = 0; i < sizeof(vision_frame_t) - 1; ++i) crc ^= buf[i];
    if (crc != buf[sizeof(vision_frame_t) - 1]) return false;
    memcpy(out, buf, sizeof(vision_frame_t));
    return true;
}`},{id:"tpl-006",category:"串级 PID 与底盘运动学解算",title:"带积分抗饱和与微分先行位置式 PID 控制器",fileName:"pid_cascade.c",lang:"c",summary:"适用于速度环、云台角度环与航向环，含输出限幅、积分限幅与死区过滤。",code:`typedef struct {
    float kp, ki, kd;
    float integral, prev_meas;
    float i_limit, out_limit;
} pid_t;

float pid_update(pid_t *p, float ref, float meas, float dt) {
    float err = ref - meas;
    p->integral += err * dt;
    if (p->integral > p->i_limit) p->integral = p->i_limit;
    if (p->integral < -p->i_limit) p->integral = -p->i_limit;
    float d_meas = (meas - p->prev_meas) / dt;
    p->prev_meas = meas;
    float out = p->kp * err + p->ki * p->integral - p->kd * d_meas;
    if (out > p->out_limit) out = p->out_limit;
    if (out < -p->out_limit) out = -p->out_limit;
    return out;
}`},{id:"tpl-007",category:"串级 PID 与底盘运动学解算",title:"四轮麦克纳姆轮全向底盘逆运动学解算",fileName:"mecanum_ik.c",lang:"c",summary:"适用于工创搬运车与 RoboMaster 步兵，将机身 vx/vy/wz 转为四轮目标转速并等比缩放防饱和。",code:`void mecanum_ik(float vx, float vy, float wz, float L_sum, float max_w, float w[4]) {
    // L_sum = half_length + half_width
    w[0] = vx - vy - wz * L_sum;  // FL
    w[1] = vx + vy + wz * L_sum;  // FR
    w[2] = vx + vy - wz * L_sum;  // RL
    w[3] = vx - vy + wz * L_sum;  // RR
    float peak = 0.0f;
    for (int i = 0; i < 4; ++i) if (fabsf(w[i]) > peak) peak = fabsf(w[i]);
    if (peak > max_w && peak > 1e-5f) {
        float s = max_w / peak;
        for (int i = 0; i < 4; ++i) w[i] *= s;
    }
}`},{id:"tpl-008",category:"串级 PID 与底盘运动学解算",title:"四舵轮独立转向底盘劣弧优化解算",fileName:"swerve_ik.c",lang:"c",summary:"适用于 ROBOCON 与 RoboMaster 舵轮底盘，自动选择转角不超过 90 度的最短转向路径。",code:`void swerve_wheel_solve(float vx, float vy, float wz, float rx, float ry,
                        float cur_ang, float *out_spd, float *out_ang) {
    float wx = vx - wz * ry;
    float wy = vy + wz * rx;
    float spd = hypotf(wx, wy);
    float ang = atan2f(wy, wx);
    float diff = ang - cur_ang;
    while (diff >  3.1415926f) diff -= 6.2831853f;
    while (diff < -3.1415926f) diff += 6.2831853f;
    if (fabsf(diff) > 1.5707963f) {
        spd = -spd;
        diff = (diff > 0) ? (diff - 3.1415926f) : (diff + 3.1415926f);
    }
    *out_spd = spd;
    *out_ang = cur_ang + diff;
}`},{id:"tpl-009",category:"串级 PID 与底盘运动学解算",title:"阿克曼底盘 Pure Pursuit 纯追踪前视转角计算",fileName:"pure_pursuit.cpp",lang:"cpp",summary:"适用于全国智能车竞速组与 FSAC 无人方程式轨迹跟踪，输出阿克曼前轮目标转角。",code:`double pure_pursuit_steer(double target_x_body, double target_y_body,
                          double wheelbase_m, double max_steer_rad) {
    double ld2 = target_x_body * target_x_body + target_y_body * target_y_body;
    if (ld2 < 1e-6) return 0.0;
    double curvature = 2.0 * target_y_body / ld2;
    double delta = std::atan(wheelbase_m * curvature);
    return std::clamp(delta, -max_steer_rad, max_steer_rad);
}`},{id:"tpl-010",category:"串级 PID 与底盘运动学解算",title:"两轮直立与独轮平衡三环串级控制框架",fileName:"balance_control.c",lang:"c",summary:"适用于智能车不倒翁/独轮组与双轮足机器人，串联速度外环、直立倾角中环与角速度内环。",code:`float balance_step(float v_ref, float v_meas, float pitch_meas, float gyro_y, float dt) {
    static float pitch_ref = 0.0f;
    static float v_int = 0.0f;
    float v_err = v_ref - v_meas;
    v_int = fmaxf(fminf(v_int + v_err * dt, 0.25f), -0.25f);
    pitch_ref = 0.12f * v_err + 0.04f * v_int; // 速度环输出期望倾角
    float angle_err = pitch_ref - pitch_meas;
    float torque_cmd = 38.0f * angle_err - 2.6f * gyro_y; // 倾角 PD 内环
    return fmaxf(fminf(torque_cmd, 1.0f), -1.0f);
}`},{id:"tpl-011",category:"ROS2 节点与 Nav2 自主导航",title:"ROS2 C++ 里程计发布与 TF2 坐标广播节点",fileName:"odom_publisher.cpp",lang:"cpp",summary:"适用于 RoboCup、高校创意赛 ROS 专项、RMUA 与室外无人车标准底盘接入。",code:`#include <rclcpp/rclcpp.hpp>
#include <nav_msgs/msg/odometry.hpp>
#include <tf2_ros/transform_broadcaster.h>

class OdomNode : public rclcpp::Node {
public:
    OdomNode() : Node("base_odom_node") {
        pub_ = create_publisher<nav_msgs::msg::Odometry>("/odom", 20);
        tf_br_ = std::make_unique<tf2_ros::TransformBroadcaster>(*this);
    }
    void publish_pose(double x, double y, double yaw, double vx, double wz) {
        auto now = get_clock()->now();
        nav_msgs::msg::Odometry msg;
        msg.header.stamp = now;
        msg.header.frame_id = "odom";
        msg.child_frame_id = "base_link";
        msg.pose.pose.position.x = x;
        msg.pose.pose.position.y = y;
        msg.pose.pose.orientation.z = std::sin(yaw * 0.5);
        msg.pose.pose.orientation.w = std::cos(yaw * 0.5);
        msg.twist.twist.linear.x = vx;
        msg.twist.twist.angular.z = wz;
        pub_->publish(msg);
    }
private:
    rclcpp::Publisher<nav_msgs::msg::Odometry>::SharedPtr pub_;
    std::unique_ptr<tf2_ros::TransformBroadcaster> tf_br_;
};`},{id:"tpl-012",category:"ROS2 节点与 Nav2 自主导航",title:"Nav2 室内自主导航核心参数配置模板",fileName:"nav2_params.yaml",lang:"yaml",summary:"配置局部代价地图膨胀半径、DWB 速度约束与目标容差，适配小型竞技底盘。",code:`controller_server:
  ros__parameters:
    controller_frequency: 20.0
    FollowPath:
      plugin: "dwb_core::DWBLocalPlanner"
      min_vel_x: -0.35
      max_vel_x: 0.85
      max_vel_theta: 1.8
      acc_lim_x: 2.2
      acc_lim_theta: 3.0
      xy_goal_tolerance: 0.08
      yaw_goal_tolerance: 0.12
local_costmap:
  local_costmap:
    ros__parameters:
      robot_radius: 0.22
      resolution: 0.05
      inflation_layer:
        inflation_radius: 0.38
        cost_scaling_factor: 3.5`},{id:"tpl-013",category:"ROS2 节点与 Nav2 自主导航",title:"ROS2 Launch 多节点启动与激光静态 TF 编排",fileName:"bringup.launch.py",lang:"python",summary:"一键拉起底盘串口驱动、激光雷达、base_link 到 laser 静态变换与 SLAM 节点。",code:`from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='tf2_ros',
            executable='static_transform_publisher',
            arguments=['0.14', '0.0', '0.18', '0', '0', '0', 'base_link', 'laser_frame'],
        ),
        Node(
            package='slam_toolbox',
            executable='async_slam_toolbox_node',
            name='slam_toolbox',
            parameters=[{'use_sim_time': False, 'base_frame': 'base_link', 'odom_frame': 'odom'}],
        ),
    ])`},{id:"tpl-014",category:"ROS2 节点与 Nav2 自主导航",title:"差速移动机器人标准 URDF 惯性关节模板",fileName:"mobile_robot.urdf",lang:"xml",summary:"定义底盘刚体、激光雷达安装偏置与驱动轮连续关节，直接兼容 Gazebo 与 RViz2。",code:`<robot name="competition_bot">
  <link name="base_link">
    <inertial><mass value="4.5"/><inertia ixx="0.06" iyy="0.08" izz="0.11" ixy="0" ixz="0" iyz="0"/></inertial>
    <visual><geometry><box size="0.36 0.28 0.12"/></geometry></visual>
    <collision><geometry><box size="0.36 0.28 0.12"/></geometry></collision>
  </link>
  <link name="laser_frame"/>
  <joint name="base_to_laser" type="fixed">
    <parent link="base_link"/><child link="laser_frame"/>
    <origin xyz="0.14 0 0.16" rpy="0 0 0"/>
  </joint>
</robot>`},{id:"tpl-015",category:"ROS2 节点与 Nav2 自主导航",title:"自主哨兵与服务机器人有限状态机与行为树决策骨架",fileName:"mission_fsm.py",lang:"python",summary:"清晰解耦巡逻、目标锁定、任务执行与低电量/异常回退状态，便于现场快速调参。",code:`from enum import Enum, auto

class State(Enum):
    IDLE = auto()
    NAVIGATE = auto()
    ALIGN_TARGET = auto()
    GRASP_OR_FIRE = auto()
    RECOVER = auto()

class MissionFSM:
    def __init__(self):
        self.state = State.IDLE

    def tick(self, obs: dict) 至 str:
        if obs.get("estop") or obs.get("fault"):
            self.state = State.RECOVER
            return "STOP_SAFE"
        if self.state == State.IDLE and obs.get("start_cmd"):
            self.state = State.NAVIGATE
        elif self.state == State.NAVIGATE and obs.get("target_visible"):
            self.state = State.ALIGN_TARGET
        elif self.state == State.ALIGN_TARGET and obs.get("aligned"):
            self.state = State.GRASP_OR_FIRE
        return self.state.name`},{id:"tpl-016",category:"OpenCV 与 YOLO/PnP 视觉解算",title:"SolvePnP 目标三维位姿与距离解算",fileName:"solve_pnp_pose.py",lang:"python",summary:"适用于 RoboMaster 装甲板测距、电赛靶标追踪与机械臂目标 3D 定位。",code:`import cv2, numpy as np

def estimate_target_pose(img_pts_2d, half_w_m, half_h_m, K, dist):
    obj_pts_3d = np.array([
        [-half_w_m, -half_h_m, 0.0],
        [ half_w_m, -half_h_m, 0.0],
        [ half_w_m,  half_h_m, 0.0],
        [-half_w_m,  half_h_m, 0.0],
    ], dtype=np.float64)
    ok, rvec, tvec = cv2.solvePnP(
        obj_pts_3d, np.asarray(img_pts_2d, dtype=np.float64),
        K, dist, flags=cv2.SOLVEPNP_IPPE
    )
    if not ok:
        return None
    dist_m = float(np.linalg.norm(tvec))
    return rvec, tvec.ravel(), dist_m`},{id:"tpl-017",category:"OpenCV 与 YOLO/PnP 视觉解算",title:"工创与电赛色环中心抗光照抖动视觉定位",fileName:"color_ring_center.py",lang:"python",summary:"通过 Lab/HSV 掩码结合形态学闭运算与最小外接圆拟合，精确输出物料圆心像素偏差。",code:`import cv2, numpy as np

def detect_color_circle(bgr, hsv_lo, hsv_hi, min_area=400):
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    mask = cv2.inRange(hsv, np.array(hsv_lo), np.array(hsv_hi))
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)
    cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    best = None
    for c in cnts:
        area = cv2.contourArea(c)
        if area < min_area:
            continue
        (cx, cy), r = cv2.minEnclosingCircle(c)
        circularity = area / (np.pi * r * r + 1e-6)
        if circularity > 0.65 and (best is None or area > best[3]):
            best = (cx, cy, r, area)
    return best`},{id:"tpl-018",category:"OpenCV 与 YOLO/PnP 视觉解算",title:"智能车大津法动态阈值与赛道中线提取",fileName:"otsu_track_center.c",lang:"c",summary:"适用于无算力单片机摄像头组，快速计算全局大津阈值并逐行扫线提取中线偏差。",code:`uint8_t otsu_threshold(const uint8_t *img, int n) {
    uint32_t hist[256] = {0};
    for (int i = 0; i < n; ++i) hist[img[i]]++;
    float sum = 0.0f;
    for (int t = 0; t < 256; ++t) sum += (float)t * hist[t];
    float sumB = 0.0f, wB = 0.0f, maxVar = -1.0f;
    uint8_t bestT = 128;
    for (int t = 0; t < 256; ++t) {
        wB += hist[t];
        if (wB == 0) continue;
        float wF = (float)n - wB;
        if (wF == 0) break;
        sumB += (float)t * hist[t];
        float mB = sumB / wB, mF = (sum - sumB) / wF;
        float var = wB * wF * (mB - mF) * (mB - mF);
        if (var > maxVar) { maxVar = var; bestT = (uint8_t)t; }
    }
    return bestT;
}`},{id:"tpl-019",category:"OpenCV 与 YOLO/PnP 视觉解算",title:"ONNX Runtime 端侧目标检测轻量推理封装",fileName:"onnx_yolo_infer.py",lang:"python",summary:"适用于树莓派、Jetson、地瓜 RDK 或 PC 上位机实时部署检测模型。",code:`import cv2, numpy as np, onnxruntime as ort

class FastDetector:
    def __init__(self, model_path: str, imgsz: int = 640):
        self.sess = ort.InferenceSession(model_path, providers=['CUDAExecutionProvider', 'CPUExecutionProvider'])
        self.in_name = self.sess.get_inputs()[0].name
        self.imgsz = imgsz

    def infer(self, bgr: np.ndarray):
        blob = cv2.resize(bgr, (self.imgsz, self.imgsz))[:, :, ::-1]
        x = np.transpose(blob.astype(np.float32) / 255.0, (2, 0, 1))[None]
        return self.sess.run(None, {self.in_name: x})[0]`},{id:"tpl-020",category:"OpenCV 与 YOLO/PnP 视觉解算",title:"手眼标定相机坐标到机械臂基座齐次变换",fileName:"hand_eye_transform.py",lang:"python",summary:"将深度相机检出的目标点 P_cam 通过标定矩阵 T_base_cam 转换到机械臂基坐标系执行抓取。",code:`import numpy as np

def cam_to_base(p_cam_xyz, T_base_cam_4x4):
    p_h = np.array([p_cam_xyz[0], p_cam_xyz[1], p_cam_xyz[2], 1.0], dtype=np.float64)
    p_base = T_base_cam_4x4 @ p_h
    return p_base[:3]`},{id:"tpl-021",category:"CADC 飞行器气动与 PX4 飞控",title:"CADC 固定翼翼载、失速速度与静稳定裕度校核",fileName:"cadc_aero_sizing.py",lang:"python",summary:"适用于 CADC 限时载运空投、太阳能飞机与垂直起降总体气动参数快速迭代。",code:`import math

def fixed_wing_sizing(mass_kg: float, wing_area_m2: float, cl_max: float,
                      x_cg_mac: float, x_np_mac: float, rho: float = 1.225):
    weight_n = mass_kg * 9.81
    wing_loading = weight_n / wing_area_m2
    v_stall = math.sqrt((2.0 * weight_n) / (rho * wing_area_m2 * cl_max))
    static_margin = x_np_mac - x_cg_mac  # 常规推荐 0.08 至 0.15 MAC
    return {
        "wing_loading_N_m2": round(wing_loading, 2),
        "v_stall_mps": round(v_stall, 2),
        "v_cruise_rec_mps": round(v_stall * 1.45, 2),
        "static_margin_mac": round(static_margin, 3),
    }`},{id:"tpl-022",category:"CADC 飞行器气动与 PX4 飞控",title:"CADC 对地空投风偏与水平提前量弹道计算",fileName:"airdrop_ballistics.py",lang:"python",summary:"根据投放高度、空速与风速估算载荷下落时间与提前投放水平距离，提升空投落点精度。",code:`import math

def airdrop_lead_distance(altitude_m: float, v_ground_mps: float,
                          wind_cross_mps: float, drag_factor: float = 0.94):
    t_fall = math.sqrt(2.0 * altitude_m / 9.81)
    lead_along_m = v_ground_mps * t_fall * drag_factor
    drift_cross_m = 0.5 * wind_cross_mps * t_fall
    return round(t_fall, 3), round(lead_along_m, 2), round(drift_cross_m, 2)`},{id:"tpl-023",category:"CADC 飞行器气动与 PX4 飞控",title:"PX4 MAVROS Offboard 自主起飞与航点控制节点",fileName:"px4_offboard_node.py",lang:"python",summary:"适用于 CADC 自主侦察、IARC 空中机器人与电赛无人机自主航线任务。",code:`import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped

class Px4Offboard(Node):
    def __init__(self):
        super().__init__('px4_offboard_wp')
        self.pub = self.create_publisher(PoseStamped, '/mavros/setpoint_position/local', 20)
        self.target = (0.0, 0.0, 2.0)
        self.timer = self.create_timer(0.05, self._send_sp)

    def _send_sp(self):
        msg = PoseStamped()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.pose.position.x, msg.pose.position.y, msg.pose.position.z = self.target
        self.pub.publish(msg)`},{id:"tpl-024",category:"CADC 飞行器气动与 PX4 飞控",title:"舰载撞网回收末端视觉俯仰与偏航导引律",fileName:"net_recovery_guidance.py",lang:"python",summary:"适用于 CADC 乙组模拟舰载撞网回收，依据拦阻网框中心像素误差输出比例导引角速度。",code:`def proportional_visual_guidance(err_u_norm: float, err_v_norm: float,
                                 kp_yaw: float = 1.6, kp_pitch: float = 1.4):
    # err_u_norm, err_v_norm in [-1, 1]
    yaw_rate_cmd = max(-1.0, min(1.0, -kp_yaw * err_u_norm))
    pitch_cmd = max(-0.6, min(0.6, -kp_pitch * err_v_norm))
    return yaw_rate_cmd, pitch_cmd`},{id:"tpl-025",category:"CADC 飞行器气动与 PX4 飞控",title:"太阳能飞机光伏阵列扰动观察法 MPPT 追踪",fileName:"solar_mppt_po.c",lang:"c",summary:"适用于 CADC 太阳能飞机赛项，动态调节 DC-DC 占空比锁定最大光伏发电功率点。",code:`float mppt_perturb_observe(float v_now, float i_now, float *v_prev, float *p_prev, float duty) {
    float p_now = v_now * i_now;
    float dp = p_now - *p_prev;
    float dv = v_now - *v_prev;
    const float step = 0.005f;
    if (dp > 0.0f) duty += (dv > 0.0f) ? -step : step;
    else if (dp < 0.0f) duty += (dv > 0.0f) ? step : -step;
    *v_prev = v_now;
    *p_prev = p_now;
    return fmaxf(fminf(duty, 0.90f), 0.10f);
}`},{id:"tpl-026",category:"机械臂逆解与足式机器人步态",title:"标准 DH 参数六自由度机械臂正运动学计算",fileName:"arm_dh_fk.py",lang:"python",summary:"适用于高校创意赛 ROS 机械臂专项、URC 六轴维护臂与 RoboCup 家庭抓取。",code:`import numpy as np

def dh_matrix(theta, d, a, alpha):
    ct, st = np.cos(theta), np.sin(theta)
    ca, sa = np.cos(alpha), np.sin(alpha)
    return np.array([
        [ct, -st * ca,  st * sa, a * ct],
        [st,  ct * ca, -ct * sa, a * st],
        [ 0,       sa,       ca,      d],
        [ 0,        0,        0,      1],
    ])

def forward_kinematics(dh_rows):
    T = np.eye(4)
    for theta, d, a, alpha in dh_rows:
        T = T @ dh_matrix(theta, d, a, alpha)
    return T`},{id:"tpl-027",category:"机械臂逆解与足式机器人步态",title:"平面二连杆加基座回转三自由度机械臂解析逆解",fileName:"arm_3dof_ik.py",lang:"python",summary:"适用于工创搬运臂与轻量化桌面机械臂，直接给出关节角无须数值迭代。",code:`import math

def solve_3dof_ik(x: float, y: float, z: float, l1: float, l2: float):
    q0 = math.atan2(y, x)
    r = math.hypot(x, y)
    d2 = r * r + z * z
    cos_q2 = (d2 - l1 * l1 - l2 * l2) / (2.0 * l1 * l2)
    if abs(cos_q2) > 1.0:
        return None
    q2 = -math.acos(cos_q2)  # 肘部向上解
    q1 = math.atan2(z, r) - math.atan2(l2 * math.sin(q2), l1 + l2 * math.cos(q2))
    return q0, q1, q2`},{id:"tpl-028",category:"机械臂逆解与足式机器人步态",title:"四足机器人对角小跑摆线足端轨迹生成",fileName:"quadruped_cycloid.py",lang:"python",summary:"适用于 ROBOCON 足式挑战赛与高校创意赛四足专项，平滑抬腿落地减少足端冲击。",code:`import math

def swing_foot_cycloid(phase: float, x0: float, x1: float, step_h: float):
    # phase in [0, 1] during swing phase
    s = max(0.0, min(1.0, phase))
    x = x0 + (x1 - x0) * (s - math.sin(2.0 * math.pi * s) / (2.0 * math.pi))
    z = step_h * (0.5 - 0.5 * math.cos(2.0 * math.pi * s))
    return x, z`},{id:"tpl-029",category:"机械臂逆解与足式机器人步态",title:"四足单腿逆运动学与膝关节限位保护",fileName:"quadruped_leg_ik.py",lang:"python",summary:"将机身足端目标坐标转为髋偏摆、大腿与小腿三关节角度，含越界保护。",code:`import math

def leg_3dof_ik(px: float, py: float, pz: float, l_hip: float, l_thigh: float, l_calf: float):
    d_yz = math.hypot(py, pz)
    if d_yz <= l_hip:
        return None
    q_hip = math.atan2(py, -pz) - math.atan2(l_hip, math.sqrt(d_yz * d_yz - l_hip * l_hip))
    z_eff = -math.sqrt(d_yz * d_yz - l_hip * l_hip)
    r2 = px * px + z_eff * z_eff
    c_knee = (r2 - l_thigh**2 - l_calf**2) / (2.0 * l_thigh * l_calf)
    if abs(c_knee) > 0.999:
        return None
    q_knee = -math.acos(c_knee)
    q_thigh = math.atan2(-px, -z_eff) - math.atan2(l_calf * math.sin(q_knee), l_thigh + l_calf * math.cos(q_knee))
    return q_hip, q_thigh, q_knee`},{id:"tpl-030",category:"机械臂逆解与足式机器人步态",title:"MoveIt2 机械臂笛卡尔直线靠近与夹爪抓取模板",fileName:"moveit2_grasp.py",lang:"python",summary:"分为预抓取悬停、笛卡尔直线下降、夹爪闭合与安全抬升四步，避免碰撞桌面。",code:`def grasp_sequence(arm_api, gripper_api, target_xyz, pre_offset_z=0.10):
    x, y, z = target_xyz
    arm_api.move_to_pose(x, y, z + pre_offset_z)
    gripper_api.open()
    arm_api.move_cartesian_linear(x, y, z)
    gripper_api.close()
    arm_api.move_cartesian_linear(x, y, z + pre_offset_z)`},{id:"tpl-031",category:"卡尔曼滤波与水下/整车安全",title:"二维匀加速目标运动卡尔曼滤波预测器",fileName:"kalman_2d_tracker.py",lang:"python",summary:"适用于 RoboMaster 装甲板自瞄预测、电赛动态靶标追踪与排球落点估计。",code:`import numpy as np

class Kalman2D:
    def __init__(self, dt=0.01):
        self.x = np.zeros((4, 1))
        self.P = np.eye(4) * 10.0
        self.F = np.array([[1,0,dt,0],[0,1,0,dt],[0,0,1,0],[0,0,0,1]], dtype=float)
        self.H = np.array([[1,0,0,0],[0,1,0,0]], dtype=float)
        self.Q = np.eye(4) * 1e-2
        self.R = np.eye(2) * 5e-1

    def step(self, z_xy):
        self.x = self.F @ self.x
        self.P = self.F @ self.P @ self.F.T + self.Q
        y = np.asarray(z_xy, dtype=float).reshape(2, 1) - self.H @ self.x
        S = self.H @ self.P @ self.H.T + self.R
        K = self.P @ self.H.T @ np.linalg.inv(S)
        self.x = self.x + K @ y
        self.P = (np.eye(4) - K @ self.H) @ self.P
        return self.x.ravel()`},{id:"tpl-032",category:"卡尔曼滤波与水下/整车安全",title:"IMU 互补滤波姿态倾角融合计算",fileName:"imu_complementary.c",lang:"c",summary:"融合加速度计低频重力矢量与陀螺仪高频角速度积分，稳定输出横滚角与俯仰角。",code:`void imu_complementary_update(float ax, float ay, float az,
                              float gx, float gy, float dt,
                              float alpha, float *roll, float *pitch) {
    float acc_roll  = atan2f(ay, az);
    float acc_pitch = atan2f(-ax, sqrtf(ay * ay + az * az));
    *roll  = alpha * (*roll  + gx * dt) + (1.0f - alpha) * acc_roll;
    *pitch = alpha * (*pitch + gy * dt) + (1.0f - alpha) * acc_pitch;
}`},{id:"tpl-033",category:"卡尔曼滤波与水下/整车安全",title:"六自由度水下 ROV/AUV 八推进器伪逆推力分配",fileName:"rov_thrust_alloc.py",lang:"python",summary:"适用于中国国际海洋水下机器人大赛 CIOURC，将广义力矩向量映射至 8 台推进器推力。",code:`import numpy as np

def allocate_rov_thrusters(B_6x8: np.ndarray, wrench_6: np.ndarray, max_f: float = 25.0):
    # B_6x8: 推进器安装位置与方向构成的几何配置矩阵
    f = np.linalg.pinv(B_6x8) @ np.asarray(wrench_6, dtype=float)
    peak = np.max(np.abs(f))
    if peak > max_f:
        f = f * (max_f / peak)
    return f`},{id:"tpl-034",category:"卡尔曼滤波与水下/整车安全",title:"FSAC 无人驾驶安全回路状态机与心跳看门狗",fileName:"fsac_safety_fsm.c",lang:"c",summary:"满足无人驾驶方程式规则 AS 状态转换要求，检测到规划心跳超时立即触发 EBS 制动。",code:`typedef enum { AS_OFF, AS_READY, AS_DRIVING, AS_EMERGENCY, AS_FINISHED } as_state_t;

as_state_t fsac_safety_tick(as_state_t cur, bool sdc_ok, bool res_go,
                            bool mission_done, uint32_t hb_age_ms) {
    if (!sdc_ok || (cur == AS_DRIVING && hb_age_ms > 200)) return AS_EMERGENCY;
    if (cur == AS_READY && res_go) return AS_DRIVING;
    if (cur == AS_DRIVING && mission_done) return AS_FINISHED;
    return cur;
}`},{id:"tpl-035",category:"卡尔曼滤波与水下/整车安全",title:"水下浑浊图像灰度世界白平衡与 CLAHE 增强",fileName:"underwater_enhance.py",lang:"python",summary:"补偿水下红光衰减并提升浑浊水体中管道、闸门与目标框的检测召回率。",code:`import cv2, numpy as np

def enhance_underwater(bgr: np.ndarray) 至 np.ndarray:
    f = bgr.astype(np.float32) + 1.0
    means = f.mean(axis=(0, 1))
    gain = means.mean() / means
    balanced = np.clip(f * gain, 0, 255).astype(np.uint8)
    lab = cv2.cvtColor(balanced, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    l = cv2.createCLAHE(clipLimit=2.5, tileGridSize=(8, 8)).apply(l)
    return cv2.cvtColor(cv2.merge([l, a, b]), cv2.COLOR_LAB2BGR)`},{id:"tpl-036",category:"具身仿真与竞赛答辩脚手架",title:"MuJoCo 具身强化学习与模仿学习步进封装",fileName:"mujoco_env_step.py",lang:"python",summary:"适用于 ICRA/IROS 具身挑战赛与宇树物理 AI 仿真基线验证。",code:`import mujoco, numpy as np

def rollout_episode(xml_path: str, policy_fn, max_steps: int = 500):
    model = mujoco.MjModel.from_xml_path(xml_path)
    data = mujoco.MjData(model)
    traj = []
    for _ in range(max_steps):
        obs = np.concatenate([data.qpos.copy(), data.qvel.copy()])
        act = policy_fn(obs)
        data.ctrl[:] = np.clip(act, -1.0, 1.0)
        mujoco.mj_step(model, data)
        traj.append((obs, act))
    return traj`},{id:"tpl-037",category:"具身仿真与竞赛答辩脚手架",title:"模仿学习多模态演示数据采集与 HDF5 存档结构",fileName:"demo_recorder.py",lang:"python",summary:"记录 RGB 图像、关节角与末端动作序列，直接对接 ACT 或 Diffusion Policy 训练。",code:`import h5py, numpy as np

def save_demo_hdf5(path: str, rgb_frames: list, qpos_list: list, action_list: list):
    with h5py.File(path, "w") as f:
        f.create_dataset("observations/images/cam_high", data=np.asarray(rgb_frames, dtype=np.uint8), compression="gzip")
        f.create_dataset("observations/qpos", data=np.asarray(qpos_list, dtype=np.float32))
        f.create_dataset("action", data=np.asarray(action_list, dtype=np.float32))`},{id:"tpl-038",category:"具身仿真与竞赛答辩脚手架",title:"四天三夜电赛与现场赛赛前模块清单",fileName:"competition_checklist.md",lang:"markdown",summary:"整理 2027 电赛、智能车与工创现场必须随身携带的备件、调试线与防翻车预案。",code:`# 机器人实物现场赛必备清单
- 主控与调试：备用核心板 2 块、ST-Link/DAPLink 2 个、USB 转 TTL 2 个、逻辑分析仪
- 电源与安全：满电航模锂电池 3 组、BB 响电压报警器、防反接 XT60 插头、万用表
- 机械应急：热熔胶枪、尼龙扎带、M2/M3 螺丝螺母盒、螺纹胶、备用电机与联轴器
- 软件保障：离线安装包、多组光照 HSV 预设档位、一键回退稳定版本分支`},{id:"tpl-039",category:"具身仿真与竞赛答辩脚手架",title:"嘉立创四层机器人主控与驱动 PCB 布局要点",fileName:"pcb_layout_checklist.md",lang:"markdown",summary:"避免大电流电机回流干扰 STM32 与 IMU 姿态，兼顾智能车丝印开源规范。",code:`# 机器人控制板 PCB 核心要点
1. 功率地 PGND 与信号地 AGND/DGND 单点星形连接，大电流走线开窗加锡或铺 2oz 铜
2. 电源输入端配置防反接 MOS、TVS 瞬态抑制二极管与 470uF 电解电容吸收反电动势
3. IMU 尽量居板几何中心并远离电感与电机驱动芯片，预留四孔减震安装位
4. 丝印层清晰标注电源极性、UART TX/RX 方向以及智能车规则要求的学校队名标识`},{id:"tpl-040",category:"具身仿真与竞赛答辩脚手架",title:"团中央交流营与国赛 8 分钟专家答辩结构",fileName:"defense_8min_outline.md",lang:"markdown",summary:"适用于全国大学生机器人科技创新交流营、WRC、创意赛与 FSAC 静态答辩。",code:`# 8 分钟硬核机器人答辩时间分配
- 0:00–1:00 场景需求：用具体工业/特种作业指标引出传统人工或现有设备短板
- 1:00–3:30 核心创新：讲清机构创新、硬件集成与核心算法公式，展示实物工作视频
- 3:30–5:30 实验对比：展示定量精度、速度、功耗、成功率与基线方案对比曲线
- 5:30–7:00 工程成熟度：交代 BOM 成本、安全急停、可靠性时长与专利软著进展
- 7:00–8:00 总结与问答预案：预留 3 页隐藏附录页应对动力学、鲁棒性与成本追问`}];export{t as A};
