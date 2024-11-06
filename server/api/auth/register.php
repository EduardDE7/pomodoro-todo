<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/User.php';

$database = new Database();
$db = $database->getConnection();

$user = new User($db);

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->username) && !empty($data->email) && !empty($data->password)) {
  $user->username = $data->username;
  $user->email = $data->email;
  $user->password = $data->password;

  $user_id = $user->create();

  if ($user_id) {
    session_start();
    $_SESSION['user_id'] = $user_id;
    $_SESSION['username'] = $user->username;

    http_response_code(201);
    echo json_encode(array(
      "message" => "User registered successfully.",
      "user_id" => $user_id,
      "username" => $user->username
    ));
  } else {
    http_response_code(503);
    echo json_encode(array("message" => "Unable to register user."));
  }
} else {
  http_response_code(400);
  echo json_encode(array("message" => "Unable to register user. Data is incomplete."));
}
