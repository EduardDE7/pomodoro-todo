<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/User.php';

$database = new Database();
$db = $database->getConnection();

$user = new User($db);

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->email) && !empty($data->password)) {
  $user->email = $data->email;
  $user->password = $data->password;

  $result = $user->login();

  if ($result) {
    session_start();
    $_SESSION['user_id'] = $result['id'];
    $_SESSION['username'] = $result['username'];
    $_SESSION['is_guest'] = $result['is_guest'] ?? false;

    http_response_code(200);
    echo json_encode(array(
      "message" => "Login successful.",
      "user_id" => $result['id'],
      "username" => $result['username'],
      "is_guest" => $result['is_guest'] ?? false
    ));
  } else {
    http_response_code(401);
    echo json_encode(array("message" => "Invalid credentials."));
  }
} else {
  http_response_code(400);
  echo json_encode(array("message" => "Unable to login. Data is incomplete."));
}
