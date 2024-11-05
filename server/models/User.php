<?php
class User
{
  private $conn;
  private $table = 'users';

  public $id;
  public $username;
  public $email;
  public $password;

  public function __construct($db)
  {
    $this->conn = $db;
  }

  public function create()
  {
    $query = "INSERT INTO " . $this->table . "
                SET
                    username = :username,
                    email = :email,
                    password_hash = :password";

    $stmt = $this->conn->prepare($query);

    $password_hash = password_hash($this->password, PASSWORD_DEFAULT);

    $stmt->bindParam(':username', $this->username);
    $stmt->bindParam(':email', $this->email);
    $stmt->bindParam(':password', $password_hash);

    if ($stmt->execute()) {
      return $this->conn->lastInsertId();
    }
    return false;
  }

  public function login()
  {
    try {
      $query = "SELECT id, username, password_hash 
                  FROM " . $this->table . "
                  WHERE email = :email";

      $stmt = $this->conn->prepare($query);
      $stmt->bindParam(':email', $this->email);
      $stmt->execute();

      $row = $stmt->fetch(PDO::FETCH_ASSOC);

      if ($row && password_verify($this->password, $row['password_hash'])) {
        return [
          'id' => $row['id'],
          'username' => $row['username']
        ];
      }
      return false;
    } catch (PDOException $e) {
      error_log("Login error: " . $e->getMessage());
      return false;
    }
  }
}
